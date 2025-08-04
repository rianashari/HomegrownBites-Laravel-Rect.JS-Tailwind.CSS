<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AdminController extends Controller
{
    public function __construct()
    {
        $this->middleware(['auth', 'admin']);
    }

    protected function getDashboardStats()
    {
        $stats = [
            'total_orders' => Order::count(),
            'pending_orders' => Order::where('status', Order::STATUS_PENDING)->count(),
            'total_products' => Product::count(),
            'low_stock_products' => Product::lowStock()->count(),
            'total_customers' => User::where('role', '!=', 'admin')->count(),
            'total_revenue' => Order::where('payment_status', Order::PAYMENT_PAID)
                ->sum('total_amount'),
            'unread_messages' => ContactMessage::unread()->count(),
            'active_discounts' => Discount::active()->count()
        ];

        // Monthly revenue chart data
        $monthlyRevenue = Order::where('payment_status', Order::PAYMENT_PAID)
            ->whereBetween('created_at', [now()->subMonths(11), now()])
            ->selectRaw('sum(total_amount) as revenue, DATE_FORMAT(created_at, "%Y-%m") as month')
            ->groupBy('month')
            ->get()
            ->pluck('revenue', 'month')
            ->toArray();

        $stats['monthly_revenue'] = $monthlyRevenue;

        // Top selling products
        $topProducts = Product::withCount(['orderItems as total_sold' => function ($query) {
                $query->whereHas('order', function ($q) {
                    $q->where('payment_status', Order::PAYMENT_PAID);
                });
            }])
            ->orderByDesc('total_sold')
            ->limit(5)
            ->get();

        $stats['top_products'] = $topProducts;

        return $stats;
    }

    public function dashboard()
    {
        $stats = $this->getDashboardStats();
        
        return view('admin.dashboard', compact('stats'));
    }

    protected function authorizeAdmin()
    {
        if (!Auth::user()->isAdmin()) {
            abort(403, 'Unauthorized action.');
        }
    }
}