import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState({ items: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const { isAuthenticated } = useAuth();

  const fetchCart = async () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const response = await axios.get('/api/cart');
      setCart(response.data);
    } catch (error) {
      console.error('Failed to fetch cart:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, [isAuthenticated]);

  const addToCart = async (productId, quantity) => {
    try {
      const response = await axios.post('/api/cart', { product_id: productId, quantity });
      setCart(response.data);
      toast.success('Product successfully added to cart');
    } catch (error) {
      console.error('Failed to add to cart:', error);
      toast.error('Failed to add product to cart');
      throw error;
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    try {
      const response = await axios.put(`/api/cart/${itemId}`, { quantity });
      setCart(response.data);
    } catch (error) {
      console.error('Failed to update quantity:', error);
      throw error;
    }
  };

  const removeFromCart = async (itemId) => {
    try {
      const response = await axios.delete(`/api/cart/${itemId}`);
      setCart(response.data);
    } catch (error) {
      console.error('Failed to remove from cart:', error);
      throw error;
    }
  };

  const backupCart = () => {
    localStorage.setItem('cartBackup', JSON.stringify(cart));
  };

  const restoreCart = () => {
    const cartBackup = localStorage.getItem('cartBackup');
    if (cartBackup) {
      setCart(JSON.parse(cartBackup));
      localStorage.removeItem('cartBackup');
    }
  };

  const clearCart = async () => {
    try {
      backupCart(); // Backup before clearing
      const response = await axios.post('/api/cart/clear');
      setCart(response.data);
    } catch (error) {
      console.error('Failed to clear cart:', error);
      throw error;
    }
  };

  const value = {
    cart,
    loading,
    fetchCart,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    restoreCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};