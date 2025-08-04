<?php

namespace App\Http\Controllers;

use App\Models\Product;

use App\Models\Review;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        try {
            \Illuminate\Support\Facades\Log::info('Fetching products with request: ', $request->all());
            $query = Product::with(['reviews']);

            if ($request->input('availability') === 'available') {
                $query->where('availability_status', 'available');
            } elseif ($request->input('availability') === 'pre-order') {
                $query->where('availability_status', 'pre-order');
            }

            // Price range filter
            if ($request->has('min_price')) {
                $query->where('price', '>=', $request->min_price);
            }
            if ($request->has('max_price')) {
                $query->where('price', '<=', $request->max_price);
            }

            // Search filter
            if ($request->has('search')) {
                $search = $request->search;
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('description', 'like', "%{$search}%");
                });
            }

            // Sorting
            $sort = $request->get('sort', 'default');
            switch ($sort) {
                case 'price_asc':
                    $query->orderBy('price');
                    break;
                case 'price_desc':
                    $query->orderByDesc('price');
                    break;
                case 'newest':
                    $query->latest();
                    break;
                case 'popular':
                    $query->withCount('orderItems')
                        ->orderByDesc('order_items_count');
                    break;
                case 'rating':
                    $query->withAvg('reviews', 'rating')->orderByDesc('reviews_avg_rating');
                    break;
                default:
                    $query->orderBy('name');
            }

            \Illuminate\Support\Facades\Log::info('SQL Query: ' . $query->toSql());
            $products = $query->paginate(12);

            // Add image_url to each product
            $products->getCollection()->transform(function ($product) {
                $product->image_url = $product->image_path ? asset('storage/' . $product->image_path) : null;
                return $product;
            });

            return response()->json($products);
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error('Error fetching products: ' . $e->getMessage());
            return response()->json(['error' => 'Could not fetch products.', 'message' => $e->getMessage()], 500);
        }
    }

    public function show(Product $product)
    {
        if (!in_array($product->availability_status, ['available', 'pre-order'])) {
            return response()->json(['error' => 'Product not found'], 404);
        }

        $product->load(['reviews.user']);
        
        // Add image_url to product
        $product->image_url = $product->image_path ? asset('storage/' . $product->image_path) : null;

        // Get related products 
        $relatedProducts = Product::where('id', '!=', $product->id)
            ->where('availability_status', 'available')
            ->inRandomOrder()
            ->limit(4)
            ->get();
            
        // Add image_url to each related product
        $relatedProducts->transform(function ($relatedProduct) {
            $relatedProduct->image_url = $relatedProduct->image_path ? asset('storage/' . $relatedProduct->image_path) : null;
            return $relatedProduct;
        });

        // Check if user has purchased this product
        $hasPurchased = false;
        if (Auth::check()) {
            $hasPurchased = Auth::user()
                ->orders()
                ->whereHas('orderItems', function ($query) use ($product) {
                    $query->where('product_id', $product->id);
                })
                ->where('status', 'delivered')
                ->exists();
        }

        return response()->json([
            'product' => $product,
            'relatedProducts' => $relatedProducts,
            'hasPurchased' => $hasPurchased
        ]);
    }



    public function review(Request $request, Product $product)
    {
        $this->middleware('auth');

        // Verify user has purchased the product
        $hasPurchased = Auth::user()
            ->orders()
            ->whereHas('orderItems', function ($query) use ($product) {
                $query->where('product_id', $product->id);
            })
            ->where('status', 'delivered')
            ->exists();

        if (!$hasPurchased) {
            return redirect()
                ->back()
                ->with('error', 'You must purchase this product before leaving a review.');
        }

        $validated = $request->validate([
            'rating' => 'required|integer|between:1,5',
            'comment' => 'required|string|max:1000'
        ]);

        // Check if user has already reviewed this product
        $existingReview = Review::where('user_id', Auth::id())
            ->where('product_id', $product->id)
            ->first();

        if ($existingReview) {
            $existingReview->update($validated);
            $message = 'Your review has been updated successfully.';
        } else {
            Review::create([
                'user_id' => Auth::id(),
                'product_id' => $product->id,
                'rating' => $validated['rating'],
                'comment' => $validated['comment'],
                'is_verified' => true
            ]);
            $message = 'Thank you for your review!';
        }

        return redirect()
            ->back()
            ->with('success', $message);
    }
}