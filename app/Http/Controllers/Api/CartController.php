<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class CartController extends Controller
{
    public function index(Request $request)
    {
        return $this->getCartData($request->user());
    }

    public function store(Request $request)
    {
        $request->validate([
            'product_id' => 'required|exists:products,id',
            'quantity' => 'required|integer|min:1',
        ]);

        $user = $request->user();
        $product = Product::findOrFail($request->product_id);

        $cart = session()->get('cart', []);

        if (isset($cart[$product->id])) {
            $cart[$product->id]['quantity'] += $request->quantity;
        } else {
            $cart[$product->id] = [
                'product' => $product,
                'quantity' => $request->quantity,
            ];
        }

        session()->put('cart', $cart);

        return $this->getCartData($user);
    }

    public function update(Request $request, $id)
    {
        $request->validate([
            'quantity' => 'required|integer|min:1',
        ]);

        $user = $request->user();
        $cart = session()->get('cart', []);

        if (isset($cart[$id])) {
            $cart[$id]['quantity'] = $request->quantity;
            session()->put('cart', $cart);
        }

        return $this->getCartData($user);
    }

    public function destroy(Request $request, $id)
    {
        $user = $request->user();
        $cart = session()->get('cart', []);

        if (isset($cart[$id])) {
            unset($cart[$id]);
            session()->put('cart', $cart);
        }

        return $this->getCartData($user);
    }

    public function clear(Request $request)
    {
        session()->forget('cart');

        return $this->getCartData($request->user());
    }

    public function persist(Request $request)
    {
        $request->validate([
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|integer',
            'items.*.name' => 'required|string',
            'items.*.quantity' => 'required|integer|min:1',
            'items.*.price' => 'required|numeric|min:0',
        ]);
        $cart = [];
        foreach ($request->items as $item) {
            $product = Product::find($item['product_id']);
            if ($product) {
                $cart[$product->id] = [
                    'product' => $product,
                    'quantity' => $item['quantity'],
                ];
            }
        }
        session(['cart' => $cart]);
        return response()->json(['message' => 'Cart persisted successfully.']);
    }

    private function getCartData($user)
    {
        $cart = session()->get('cart', []);
        $items = [];
        $total = 0;

        foreach ($cart as $id => $details) {
            $items[] = [
                'id' => $id,
                'product' => $details['product'],
                'quantity' => $details['quantity'],
            ];
            $total += $details['product']->price * $details['quantity'];
        }

        return response()->json([
            'items' => $items,
            'total' => $total,
        ]);
    }
}