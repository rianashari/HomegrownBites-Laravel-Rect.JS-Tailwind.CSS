<?php

use Illuminate\Support\Facades\Route;

use App\Http\Controllers\HomeController;
use App\Http\Controllers\ProductController;

use App\Http\Controllers\CartController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\Admin\AdminController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\CustomerController;
use App\Http\Controllers\Admin\GraphController;

use App\Http\Controllers\Admin\OrderController as AdminOrderController;
use App\Http\Controllers\Api\UserAddressController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\OrderController as ApiOrderController;


// API Routes for React Frontend
Route::prefix('api')->group(function () {
    // Auth Routes
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);
    
    Route::get('/featured-products', [\App\Http\Controllers\Api\ProductController::class, 'featured']);
    Route::get('/all-products', [\App\Http\Controllers\Api\ProductController::class, 'allProducts']);
    Route::get('/products', [ProductController::class, 'index']);
    Route::get('/products/{product}', [ProductController::class, 'show']);
    Route::post('/products/{product}/review', [ProductController::class, 'review'])->middleware('auth');
    
    // Cart routes accessible to guests and authenticated users
    Route::get('/cart', [\App\Http\Controllers\Api\CartController::class, 'index']);
    Route::post('/cart', [\App\Http\Controllers\Api\CartController::class, 'store']);
    Route::put('/cart/{id}', [\App\Http\Controllers\Api\CartController::class, 'update']);
    Route::delete('/cart/{id}', [\App\Http\Controllers\Api\CartController::class, 'destroy']);
    Route::post('/cart/clear', [\App\Http\Controllers\Api\CartController::class, 'clear']);
    Route::post('/cart/persist', [\App\Http\Controllers\Api\CartController::class, 'persist']);

    // Authenticated user routes
    Route::middleware('auth')->group(function () {
        Route::get('/user/profile', [UserController::class, 'profile']);
        Route::patch('/user/profile', [UserController::class, 'updateProfile']);
        Route::post('/user/password', [UserController::class, 'changePassword']);
        Route::get('/user/orders', [UserController::class, 'orders']);
        Route::get('/user/orders/{order}', [UserController::class, 'showOrder']);

        Route::get('/profile', [\App\Http\Controllers\Api\ProfileController::class, 'show']);
        Route::put('/profile', [\App\Http\Controllers\Api\ProfileController::class, 'update']);
        Route::apiResource('addresses', UserAddressController::class);
        Route::get('/orders', [ApiOrderController::class, 'index']);
        Route::post('/orders', [ApiOrderController::class, 'store']);

        Route::post('/orders/{order}/cancel', [ApiOrderController::class, 'cancel']);
        Route::post('/orders/{order}/confirm-payment', [ApiOrderController::class, 'confirmPayment']);
    });
    // Allow guest access to order details for payment confirmation
    Route::get('/orders/{order}', [ApiOrderController::class, 'show']);
});

// Admin API Routes
Route::prefix('api/admin')->middleware(['auth:sanctum', 'admin'])->group(function () {
    Route::get('/dashboard/stats', [DashboardController::class, 'stats']);
    Route::get('/dashboard/revenue-chart', [DashboardController::class, 'revenueChart']);
    Route::get('/dashboard/recent-orders', [DashboardController::class, 'recentOrders']);
    Route::get('/products', [\App\Http\Controllers\Admin\AdminProductController::class, 'index']);
    Route::put('/products/{id}/availability', [\App\Http\Controllers\Admin\AdminProductController::class, 'updateAvailability']);
    Route::resource('products', \App\Http\Controllers\Admin\AdminProductController::class)->except(['index', 'create', 'edit', 'show']);
    Route::resource('categories', \App\Http\Controllers\Api\Admin\CategoryController::class);
    Route::put('/orders/{order}/status', [AdminOrderController::class, 'updateStatus']);
    Route::put('/orders/{order}/transfer-status', [AdminOrderController::class, 'updateTransferStatus']);
    Route::resource('orders', AdminOrderController::class);
    
        Route::resource('customers', CustomerController::class);

    Route::get('/graph/total-revenue', [GraphController::class, 'getTotalRevenue']);
    Route::get('/graph/total-orders', [GraphController::class, 'getTotalOrders']);
});

// Catch-all route for React frontend
Route::get('/{path?}', function () {
    return view('welcome');
})->where('path', '.*');
