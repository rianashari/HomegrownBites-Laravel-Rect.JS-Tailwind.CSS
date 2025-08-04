<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class GraphController extends Controller
{
    public function getTotalRevenue()
    {
        $totalRevenue = Order::whereIn('status', ['completed', 'processing', 'shipped'])->sum('total_amount');
        return response()->json(['total_revenue' => $totalRevenue]);
    }

    public function getTotalOrders()
    {
        $totalOrders = Order::count();
        return response()->json(['total_orders' => $totalOrders]);
    }
}