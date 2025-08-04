<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\Discount;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Session;

class CartController extends Controller
{
    public function index()
    {
        $cartItems = $this->getCartItems();
        $subtotal = $this->calculateSubtotal();
        $discount = $this->getDiscount();
        $total = $subtotal - $discount;

        return view('cart.index', compact('cartItems', 'subtotal', 'discount', 'total'));
    }

    public function add(Request $request, Product $product)
    {
        if (!$product->is_available || $product->stock_quantity <= 0) {
            return response()->json([
                'success' => false,
                'message' => 'Product is not available.'
            ]);
        }

        $quantity = $request->input('quantity', 1);

        if ($quantity > $product->stock_quantity) {
            return response()->json([
                'success' => false,
                'message' => 'Requested quantity is not available in stock.'
            ]);
        }

        $cart = Session::get('cart', []);

        if (isset($cart[$product->id])) {
            $newQuantity = $cart[$product->id]['quantity'] + $quantity;
            if ($newQuantity > $product->stock_quantity) {
                return response()->json([
                    'success' => false,
                    'message' => 'Cannot add more of this item to cart due to stock limitations.'
                ]);
            }
            $cart[$product->id]['quantity'] = $newQuantity;
        } else {
            $cart[$product->id] = [
                'name' => $product->name,
                'price' => $product->price,
                'quantity' => $quantity,
                'image' => $product->image_path
            ];
        }

        Session::put('cart', $cart);

        return response()->json([
            'success' => true,
            'message' => 'Product added to cart successfully.',
            'cartCount' => $this->getCartCount()
        ]);
    }

    public function update(Request $request, Product $product)
    {
        $quantity = $request->input('quantity');

        if ($quantity > $product->stock_quantity) {
            return response()->json([
                'success' => false,
                'message' => 'Requested quantity is not available in stock.'
            ]);
        }

        $cart = Session::get('cart', []);

        if (isset($cart[$product->id])) {
            if ($quantity <= 0) {
                unset($cart[$product->id]);
            } else {
                $cart[$product->id]['quantity'] = $quantity;
            }
            Session::put('cart', $cart);

            return response()->json([
                'success' => true,
                'message' => 'Cart updated successfully.',
                'subtotal' => $this->calculateSubtotal(),
                'total' => $this->calculateTotal(),
                'cartCount' => $this->getCartCount()
            ]);
        }

        return response()->json([
            'success' => false,
            'message' => 'Product not found in cart.'
        ]);
    }

    public function remove(Product $product)
    {
        $cart = Session::get('cart', []);

        if (isset($cart[$product->id])) {
            unset($cart[$product->id]);
            Session::put('cart', $cart);

            return response()->json([
                'success' => true,
                'message' => 'Product removed from cart successfully.',
                'subtotal' => $this->calculateSubtotal(),
                'total' => $this->calculateTotal(),
                'cartCount' => $this->getCartCount()
            ]);
        }

        return response()->json([
            'success' => false,
            'message' => 'Product not found in cart.'
        ]);
    }

    public function clear()
    {
        Session::forget('cart');
        Session::forget('discount');

        return redirect()->route('cart.index')
            ->with('success', 'Cart cleared successfully.');
    }

    public function applyDiscount(Request $request)
    {
        $code = $request->input('code');
        $discount = Discount::where('code', $code)->first();

        if (!$discount || !$discount->isValid()) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid or expired discount code.'
            ]);
        }

        $subtotal = $this->calculateSubtotal();

        if ($discount->min_order_amount && $subtotal < $discount->min_order_amount) {
            return response()->json([
                'success' => false,
                'message' => "Minimum order amount of {$discount->min_order_amount} required for this discount."
            ]);
        }

        Session::put('discount', [
            'code' => $discount->code,
            'amount' => $discount->calculateDiscount($subtotal)
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Discount applied successfully.',
            'discount' => $discount->calculateDiscount($subtotal),
            'total' => $this->calculateTotal()
        ]);
    }

    protected function getCartItems()
    {
        $cart = Session::get('cart', []);
        $items = [];

        foreach ($cart as $id => $item) {
            $product = Product::find($id);
            if ($product && $product->is_available) {
                $items[] = array_merge($item, ['id' => $id, 'product' => $product]);
            }
        }

        return $items;
    }

    protected function calculateSubtotal()
    {
        $subtotal = 0;
        foreach ($this->getCartItems() as $item) {
            $subtotal += $item['price'] * $item['quantity'];
        }
        return $subtotal;
    }

    protected function getDiscount()
    {
        $discount = Session::get('discount');
        return $discount ? $discount['amount'] : 0;
    }

    protected function calculateTotal()
    {
        return $this->calculateSubtotal() - $this->getDiscount();
    }

    protected function getCartCount()
    {
        return array_sum(array_column(Session::get('cart', []), 'quantity'));
    }
}