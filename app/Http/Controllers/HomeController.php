<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\Category;
use Illuminate\Http\Request;

class HomeController extends Controller
{
    public function index()
    {
        // Get featured products
        $featuredProducts = Product::with(['categories', 'reviews'])
            ->available()
            ->inRandomOrder()
            ->limit(6)
            ->get();

        // Get best-selling products
        $bestSellers = Product::withCount(['orderItems as total_sold' => function ($query) {
                $query->whereHas('order', function ($q) {
                    $q->where('payment_status', 'paid');
                });
            }])
            ->available()
            ->orderByDesc('total_sold')
            ->limit(8)
            ->get();

        // Get all categories with their product counts
        $categories = Category::withCount(['products' => function ($query) {
                $query->available();
            }])
            ->having('products_count', '>', 0)
            ->get();

        // Get latest products
        $newArrivals = Product::with('categories')
            ->available()
            ->latest()
            ->limit(8)
            ->get();

        return view('welcome', compact(
            'featuredProducts',
            'bestSellers',
            'categories',
            'newArrivals'
        ));
    }

    public function about()
    {
        return view('about');
    }

    public function contact()
    {
        return view('contact');
    }

    public function submitContact(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'subject' => 'required|string|max:255',
            'message' => 'required|string'
        ]);

        ContactMessage::create($validated);

        return redirect()
            ->back()
            ->with('success', 'Thank you for your message. We will get back to you soon!');
    }

    public function newsletter(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email|max:255'
        ]);

        $subscriber = NewsletterSubscriber::firstOrNew(['email' => $validated['email']]);

        if (!$subscriber->exists || !$subscriber->is_active) {
            $subscriber->subscribe();
            $message = 'Thank you for subscribing to our newsletter!';
        } else {
            $message = 'You are already subscribed to our newsletter.';
        }

        return response()->json([
            'success' => true,
            'message' => $message
        ]);
    }

    public function unsubscribe(Request $request, $email)
    {
        $subscriber = NewsletterSubscriber::where('email', $email)->first();

        if ($subscriber) {
            $subscriber->unsubscribe();
            $message = 'You have been successfully unsubscribed from our newsletter.';
        } else {
            $message = 'Email address not found in our subscription list.';
        }

        return view('unsubscribe', compact('message'));
    }
}