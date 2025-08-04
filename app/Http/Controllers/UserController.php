<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    public function __construct()
    {
        $this->middleware('auth');
    }

    public function dashboard()
    {
        $user = Auth::user();
        
        $recentOrders = $user->orders()
            ->with(['items.product', 'shippingAddress'])
            ->latest()
            ->take(5)
            ->get();

        $stats = [
            'total_orders' => $user->orders()->count(),
            'total_spent' => $user->orders()
                ->where('payment_status', Order::PAYMENT_PAID)
                ->sum('total_amount'),
            'pending_orders' => $user->orders()
                ->where('status', Order::STATUS_PENDING)
                ->count(),
            'reviews_count' => $user->reviews()->count()
        ];

        return view('user.dashboard', compact('recentOrders', 'stats'));
    }

    public function profile()
    {
        $user = Auth::user();
        return view('user.profile', compact('user'));
    }

    public function updateProfile(Request $request)
    {
        $user = Auth::user();

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => ['required', 'email', Rule::unique('users')->ignore($user->id)],
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string|max:255',
            'city' => 'nullable|string|max:100',
            'state' => 'nullable|string|max:100',
            'postal_code' => 'nullable|string|max:20',
            'country' => 'nullable|string|max:100'
        ]);

        $user->update($validated);

        return redirect()
            ->route('user.profile')
            ->with('success', 'Profile updated successfully.');
    }

    public function changePassword(Request $request)
    {
        $validated = $request->validate([
            'current_password' => 'required',
            'password' => 'required|string|min:8|confirmed'
        ]);

        $user = Auth::user();

        if (!Hash::check($validated['current_password'], $user->password)) {
            return back()->withErrors([
                'current_password' => 'The provided password does not match your current password.'
            ]);
        }

        $user->update([
            'password' => Hash::make($validated['password'])
        ]);

        return redirect()
            ->route('user.profile')
            ->with('success', 'Password changed successfully.');
    }

    public function orders(Request $request)
    {
        $query = Auth::user()->orders()
            ->with(['items.product', 'shippingAddress'])
            ->latest();

        // Filter by status
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        // Search by order number
        if ($request->has('search')) {
            $query->where('order_number', 'like', "%{$request->search}%");
        }

        // Date range filter
        if ($request->has('date_from')) {
            $query->whereDate('created_at', '>=', $request->date_from);
        }
        if ($request->has('date_to')) {
            $query->whereDate('created_at', '<=', $request->date_to);
        }

        $orders = $query->paginate(10);

        return view('user.orders.index', compact('orders'));
    }

    public function showOrder(Order $order)
    {
        if ($order->user_id !== Auth::id()) {
            abort(403);
        }

        $order->load(['items.product', 'shippingAddress']);

        return view('user.orders.show', compact('order'));
    }

    public function reviews()
    {
        $reviews = Auth::user()
            ->reviews()
            ->with('product')
            ->latest()
            ->paginate(10);

        return view('user.reviews', compact('reviews'));
    }

    public function deleteReview(Review $review)
    {
        if ($review->user_id !== Auth::id()) {
            abort(403);
        }

        $review->delete();

        return redirect()
            ->route('user.reviews')
            ->with('success', 'Review deleted successfully.');
    }
}