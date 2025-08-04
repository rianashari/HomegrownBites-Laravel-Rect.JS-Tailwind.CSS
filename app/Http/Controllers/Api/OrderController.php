<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use App\Models\Order;

class OrderController extends Controller
{
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'shipping_address' => 'required|array',
            'shipping_address.full_name' => 'required|string|max:255',
            'shipping_address.address' => 'required|string|max:255',
            'shipping_address.city' => 'required|string|max:255',
            'shipping_address.postal_code' => 'required|string|max:20',
            'shipping_address.phone_number' => 'required|string|max:20',
            'payment_method' => 'required|string|in:bank_transfer,qris',
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|integer',
            'items.*.name' => 'required|string',
            'items.*.quantity' => 'required|integer|min:1',
            'items.*.price' => 'required|numeric|min:0',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

        $cart = $request->input('items', []);
        if (empty($cart)) {
            return response()->json(['message' => 'Your cart is empty.'], 400);
        }

        $totalAmount = array_reduce($cart, function ($sum, $item) {
            return $sum + ($item['price'] * $item['quantity']);
        }, 0);

        $orderItems = array_map(function($item) {
            return [
                'product_id' => $item['product_id'],
                'name' => $item['name'],
                'quantity' => $item['quantity'],
                'price' => $item['price'],
            ];
        }, $cart);

        $itemCount = array_sum(array_column($cart, 'quantity'));

        $order = DB::transaction(function () use ($request, $totalAmount, $itemCount, $orderItems) {
            $order = Order::create([
            'user_id' => Auth::id(),
            'order_number' => 'ORD-' . strtoupper(uniqid()),
            'custom_order_id' => Order::generateCustomOrderId(),
            'total_amount' => $totalAmount,
            'status' => Order::STATUS_PENDING,
            'transfer_status' => 'pending',
            'payment_method' => $request->payment_method,
            'item_count' => $itemCount,
            'shipping_cost' => 0, // Assuming free shipping for now
            'shipping_address' => $request->shipping_address,
            'items' => json_encode($orderItems),
        ]);

        foreach ($orderItems as $item) {
            $order->orderItems()->create([
                'product_id' => $item['product_id'],
                'quantity' => $item['quantity'],
                'unit_price' => $item['price'],
                'subtotal' => $item['price'] * $item['quantity'],
            ]);
        }

        // session()->forget('cart'); // Tidak perlu hapus cart dari session karena sudah tidak digunakan

            return $order;
        });

        return response()->json($order->load('orderItems'), 201);
    }

        public function index(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'status' => 'sometimes|in:pending,processing,completed,declined',
            'transfer_status' => 'sometimes|in:pending,waiting_validation,paid,unsuccessful,failed',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

        $orders = $request->user()->orders();

        if ($request->has('status')) {
            $orders->where('status', $request->status);
        }

        if ($request->has('transfer_status')) {
            $orders->where('transfer_status', $request->transfer_status);
        }

        return response()->json($orders->with('orderItems.product')->latest()->get());
    }

    public function show(Request $request, Order $order)
    {
        $user = $request->user();

        // If a user is authenticated, ensure they own the order.
        // Guests can view the order details for payment confirmation.
        if ($user && $order->user_id !== $user->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $order->load('orderItems.product');
        $orderArray = $order->toArray();
        $orderArray['shipping_address'] = $order->shipping_address;
        // Map orderItems to items array for frontend compatibility
        $orderArray['items'] = array_map(function($item) {
            return [
                'id' => $item['id'],
                'name' => $item['product']['name'] ?? '',
                'quantity' => $item['quantity'],
                'price' => $item['unit_price'],
            ];
        }, $orderArray['order_items'] ?? []);
        unset($orderArray['order_items']);

        return response()->json($orderArray);
    }

    public function cancel(Request $request, Order $order)
    {
        if ($request->user()->id !== $order->user_id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        if ($order->status !== 'pending' || !in_array($order->transfer_status, ['pending', 'waiting_validation'])) {
            return response()->json(['message' => 'This order cannot be cancelled.'], 400);
        }

        $order->update(['status' => 'cancelled']);

        return response()->json(['message' => 'Order cancelled successfully.']);
    }

    public function confirmPayment(Request $request, Order $order)
    {
        if ($request->user()->id !== $order->user_id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        if ($order->status !== 'pending' || $order->transfer_status !== 'pending') {
            return response()->json(['message' => 'This order cannot be confirmed.'], 400);
        }

        // Ubah status menjadi "waiting for validation" bukan langsung "paid"
        $order->update(['transfer_status' => 'waiting_validation', 'status' => 'pending']);

        return response()->json(['message' => 'Payment confirmation submitted. Waiting for admin validation.']);
    }
}