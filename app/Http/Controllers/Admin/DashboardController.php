<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function stats(Request $request)
    {
        $totalOrders = Order::count();
        $totalRevenue = Order::where('status', '!=', 'cancelled')->sum('total_amount');
        $activeProducts = Product::where('availability_status', 'available')->count();
        $customerGrowth = User::where('created_at', '>=', now()->subMonth())->count();

        return response()->json([
            'totalOrders' => $totalOrders,
            'totalRevenue' => $totalRevenue,
            'activeProducts' => $activeProducts,
            'customerGrowth' => $customerGrowth,
        ]);
    }

    public function revenueChart(Request $request)
    {
        $revenueData = Order::select(
            DB::raw('DATE(created_at) as date'),
            DB::raw('SUM(total_amount) as total')
        )
        ->where('created_at', '>=', now()->subDays(7))
        ->groupBy('date')
        ->orderBy('date', 'asc')
        ->get();

        $labels = $revenueData->pluck('date')->map(function ($date) {
            return date('M d', strtotime($date));
        });

        $data = $revenueData->pluck('total');

        return response()->json(['labels' => $labels, 'data' => $data]);
    }

    public function recentOrders(Request $request)
    {
        $recentOrders = Order::with('user')->latest()->take(5)->get();

        return response()->json($recentOrders);
    }
}
