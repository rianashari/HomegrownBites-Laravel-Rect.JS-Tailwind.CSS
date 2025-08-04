<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\ShippingAddress;
use App\Http\Requests\ProcessCheckoutRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Session;

class CheckoutController extends Controller
{
    public function __construct()
    {
        $this->middleware('auth');
    }

    public function index()
    {
        if (!Session::has('cart') || empty(Session::get('cart'))) {
            return redirect()->route('cart.index')
                ->with('error', 'Your cart is empty.');
        }

        $cartItems = app(CartController::class)->getCartItems();
        $subtotal = 0;
        
        // Verify stock and calculate subtotal
        foreach ($cartItems as $item) {
            if ($item['quantity'] > $item['product']->stock_quantity) {
                return redirect()->route('cart.index')
                    ->with('error', "Sorry, {$item['name']} has insufficient stock. Please update your cart.");
            }
            $subtotal += $item['price'] * $item['quantity'];
        }

        $discount = Session::get('discount', ['amount' => 0])['amount'];
        $total = $subtotal - $discount;

        // Get shipping methods and rates
        $shippingMethods = [
            'standard' => ['name' => 'Standard Shipping', 'cost' => 5.00, 'days' => '3-5'],
            'express' => ['name' => 'Express Shipping', 'cost' => 15.00, 'days' => '1-2'],
        ];

        return view('checkout.index', compact(
            'cartItems',
            'subtotal',
            'discount',
            'total',
            'shippingMethods'
        ));
    }

    public function process(ProcessCheckoutRequest $request)
    {
        $validated = $request->validated();

        $cartItems = app(CartController::class)->getCartItems();
        if (empty($cartItems)) {
            return redirect()->route('cart.index')
                ->with('error', 'Your cart is empty.');
        }

        try {
            DB::beginTransaction();

            $order = $this->createOrder($validated, $cartItems);

            DB::commit();

            // Clear cart and discount after successful order creation
            Session::forget(['cart', 'discount']);

            // Process payment
            if ($validated['payment_method'] === 'stripe') {
                return $this->processStripePayment($order, $request);
            } else {
                return $this->processPayPalPayment($order, $request);
            }

        } catch (\Exception $e) {
            DB::rollBack();
            
            return redirect()->back()
                ->with('error', 'An error occurred while processing your order. Please try again.');
        }
    }

    protected function processStripePayment(Order $order, \Illuminate\Http\Request $request)
    {
        // TODO: Implement Stripe payment processing
        // This is where you would integrate with Stripe's API
        return redirect('/payment-confirmation/' . $order->id);
    }

    protected function processPayPalPayment(Order $order, \Illuminate\Http\Request $request)
    {
        // TODO: Implement PayPal payment processing
        // This is where you would integrate with PayPal's API
        return redirect('/payment-confirmation/' . $order->id);
    }

    public function success(Order $order)
    {
        if ($order->user_id !== Auth::id()) {
            abort(403);
        }

        return view('checkout.success', compact('order'));
    }

    private function createOrder(array $validated, array $cartItems): Order
    {
        $shippingCost = 5.00; // Default shipping cost
        $subtotal = collect($cartItems)->sum(function ($item) {
            return $item['price'] * $item['quantity'];
        });

        $discount = Session::get('discount', ['amount' => 0])['amount'];
        $total = $subtotal + $shippingCost - $discount;

        $order = Order::create([
            'user_id' => Auth::id(),
            'order_number' => Order::generateOrderNumber(),
            'total_amount' => $total,
            'status' => Order::STATUS_PENDING,
            'payment_status' => Order::PAYMENT_PENDING,
            'payment_method' => $validated['payment_method'],
            'shipping_cost' => $shippingCost
        ]);

        foreach ($cartItems as $item) {
            OrderItem::create([
                'order_id' => $order->id,
                'product_id' => $item['id'],
                'quantity' => $item['quantity'],
                'unit_price' => $item['price'],
                'subtotal' => $item['price'] * $item['quantity']
            ]);
        }

        ShippingAddress::create(array_merge(
            ['order_id' => $order->id],
            collect($validated)->only([
                'full_name',
                'address_line1',
                'address_line2',
                'city',
                'state',
                'postal_code',
                'country',
                'phone_number'
            ])->toArray()
        ));

        return $order;
    }
}