import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import axios from 'axios';

const Cart = () => {
  const navigate = useNavigate();
  
  const { cart, loading, updateQuantity, removeFromCart } = useCart();
  const cartItems = cart?.items || [];

  const subtotal = cartItems.reduce((sum, item) => sum + ((item.product?.price || 0) * item.quantity), 0);
  const shippingCost = subtotal > 50 ? 0 : 5.99;
  const total = subtotal + shippingCost;

  const proceedToCheckout = async () => {
    if (cartItems.length === 0) {
      alert('Your cart is empty');
      return;
    }
    try {
      const items = cartItems.map(item => ({
        product_id: item.product?.id,
        name: item.product?.name,
        quantity: item.quantity,
        price: item.product?.price
      }));
      await axios.post('/api/cart/persist', { items });
      navigate('/checkout');
    } catch (error) {
      alert('Failed to save cart data. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Shopping Cart</h1>
        <p className="mt-8 text-gray-500 text-lg">Loading your cart...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold tracking-tight text-gray-900">Shopping Cart</h1>

      {cartItems.length === 0 ? (
        <div className="mt-8 text-center">
          <p className="text-gray-500 text-lg">Your cart is empty</p>
          <Link
            to="/products"
            className="mt-4 inline-block bg-green-600 text-white px-6 py-3 rounded-md font-medium hover:bg-green-700"
          >
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="mt-8 lg:grid lg:grid-cols-12 lg:gap-x-12">
          <div className="lg:col-span-7">
            <ul className="divide-y divide-gray-200">
              {cartItems.map((item) => (
                <li key={item.id} className="flex py-6">
                                    <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-md border border-gray-200">
                    <img 
                        src={item.product?.image_url} 
                        alt={item.product?.name} 
                        className="h-full w-full object-cover object-center"
                    />
                  </div>

                  <div className="ml-4 flex flex-1 flex-col">
                    <div className="flex justify-between text-base font-medium text-gray-900">
                                            <h3>
                        <Link to={`/products/${item.product?.slug}`}>{item.product?.name}</Link>
                      </h3>
                      <p className="ml-4">Rp{(((item.product?.price || 0) * item.quantity)).toLocaleString('id-ID')}</p>
                    </div>
                    <div className="flex flex-1 items-end justify-between text-sm">
                      <div className="flex items-center">
                                                <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          className="px-2 py-1 border rounded-l-md hover:bg-gray-50"
                        >
                          -
                        </button>
                        <span className="px-4 py-1 border-t border-b">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="px-2 py-1 border rounded-r-md hover:bg-gray-50"
                        >
                          +
                        </button>
                      </div>
                                            <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        className="font-medium text-green-600 hover:text-green-500"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 lg:mt-0 lg:col-span-5">
            <div className="bg-gray-50 rounded-lg px-4 py-6 sm:p-6 lg:p-8">
              <h2 className="text-lg font-medium text-gray-900">Order Summary</h2>
              <div className="mt-6 space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-600">Subtotal</p>
                  <p className="text-sm font-medium text-gray-900">Rp{subtotal.toLocaleString('id-ID')}</p>
                </div>



                <div className="flex items-center justify-between text-sm">
                  <p className="text-gray-600">Shipping</p>
                  <p className="text-gray-900">
                    {shippingCost === 0 ? 'Free' : `Rp${shippingCost.toLocaleString('id-ID')}`}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-gray-200 pt-4">
                  <p className="text-base font-medium text-gray-900">Total</p>
                  <p className="text-base font-medium text-gray-900">Rp{total.toLocaleString('id-ID')}</p>
                </div>
              </div>



              <div className="mt-6">
                <button
                  onClick={proceedToCheckout}
                  className="w-full bg-green-600 border border-transparent rounded-md shadow-sm py-3 px-4 text-base font-medium text-white hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                >
                  Proceed to Checkout
                </button>
              </div>

              <div className="mt-6 text-center">
                <Link
                  to="/products"
                  className="text-sm font-medium text-green-600 hover:text-green-500"
                >
                  Continue Shopping
                  <span aria-hidden="true"> →</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;