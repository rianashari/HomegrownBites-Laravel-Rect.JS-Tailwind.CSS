<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Product;

class ProductController extends Controller
{
    public function featured()
    {
        $products = Product::latest()->take(3)->get();
        return response()->json($products);
    }

    public function allProducts(Request $request)
    {
        $availability = $request->query('availability_status');

        if ($availability && $availability !== 'all') {
            $products = Product::where('availability_status', $availability)->get();
            return response()->json($products);
        } else {
            $products = Product::all()->groupBy('availability_status');
            return response()->json($products);
        }
    }
}