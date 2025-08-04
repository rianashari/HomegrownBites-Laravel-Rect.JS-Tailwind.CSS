<?php

namespace App\Http\Controllers\Admin;

use App\Models\Order;
use Illuminate\Http\Request;

class OrderController extends AdminController
{
    public function index(Request $request)
    {
        $query = Order::with(['user', 'orderItems.product'])
            ->latest();

        // Filter by status
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        // Filter by payment status
        if ($request->has('transfer_status')) {
            $query->where('transfer_status', $request->transfer_status);
        }

        // Search by order number or customer name
        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('order_number', 'like', "%{$search}%")
                    ->orWhereHas('user', function ($q) use ($search) {
                        $q->where('name', 'like', "%{$search}%")
                            ->orWhere('email', 'like', "%{$search}%");
                    });
            });
        }

        // Date range filter
        if ($request->has('date_from')) {
            $query->whereDate('created_at', '>=', $request->date_from);
        }
        if ($request->has('date_to')) {
            $query->whereDate('created_at', '<=', $request->date_to);
        }

        // If request expects JSON (API), return JSON
        if ($request->wantsJson() || $request->is('api/*') || $request->is('api/admin/*')) {
            $orders = $query->get();
            // Return only the required fields for each order
            $orders = $orders->map(function ($order) {
                return [
                    'order_number' => $order->order_number,
                    'total_amount' => $order->total_amount,
                    'payment_method' => $order->payment_method,
                    'status' => $order->status,
                    'transfer_status' => $order->transfer_status
                ];
            });
            return response()->json($orders);
        }

        $orders = $query->paginate(15);
        return view('admin.orders.index', compact('orders'));
    }

    public function show(Order $order)
    {
        $order->load(['user', 'orderItems.product', 'shippingAddress']);
        return view('admin.orders.show', compact('order'));
    }

    public function updateStatus(Request $request, Order $order)
    {
        $request->validate([
            'status' => 'required|string|in:pending,processing,shipped,delivered,cancelled'
        ]);

        $order->update([
            'status' => $request->status
        ]);

        return response()->json([
            'message' => 'Order status updated successfully',
            'status' => $order->status
        ]);
    }

    public function updateTransferStatus(Request $request, Order $order)
    {
        $request->validate([
            'transfer_status' => 'required|string|in:pending,waiting_validation,paid,unsuccessful'
        ]);

        $order->update([
            'transfer_status' => $request->transfer_status
        ]);

        // Jika admin mengubah status menjadi 'paid', ubah juga status order menjadi 'processing'
        if ($request->transfer_status === 'paid') {
            $order->update(['status' => 'processing']);
        }

        return response()->json([
            'message' => 'Payment status updated successfully',
            'transfer_status' => $order->transfer_status
        ]);
    }

    public function updateTracking(Request $request, Order $order)
    {
        $validated = $request->validate([
            'tracking_number' => 'required|string|max:255'
        ]);

        $order->update([
            'tracking_number' => $validated['tracking_number']
        ]);

        // Send tracking information to customer
        // TODO: Implement notification system

        return redirect()
            ->route('admin.orders.show', $order)
            ->with('success', 'Tracking number updated successfully.');
    }

    public function export(Request $request)
    {
        $query = Order::with(['user', 'orderItems.product', 'shippingAddress']);

        // Apply filters similar to index method
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        if ($request->has('date_from')) {
            $query->whereDate('created_at', '>=', $request->date_from);
        }

        if ($request->has('date_to')) {
            $query->whereDate('created_at', '<=', $request->date_to);
        }

        $orders = $query->get();

        // Generate CSV or Excel file
        // TODO: Implement export functionality

        return response()->download($exportPath);
    }

    public function printInvoice(Order $order)
    {
        $order->load(['user', 'orderItems.product', 'shippingAddress']);
        return view('admin.orders.invoice', compact('order'));
    }
}