import React from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { Toaster } from 'react-hot-toast';

const MainLayout = ({ children, showUserSidebar = false }) => {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();
  
  const handleLogout = async () => {
    const redirectPath = await logout();
    if (redirectPath === "/") {
      window.location.href = "/";
    } else {
      navigate(redirectPath);
    }
  };
  return (
    <div className="min-h-screen bg-gray-50">
      <Toaster position="top-center" reverseOrder={false} />
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex">
              <Link to="/" className="flex items-center">
                <span className="text-xl font-semibold text-green-600">Homegrown Bites</span>
              </Link>
              <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
                <Link to="/products" className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-900">
                  Produk Kami
                </Link>
                <Link to="/about" className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-500 hover:text-gray-900">
                  Tentang Kami
                </Link>
                <Link to="/contact" className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-500 hover:text-gray-900">
                  Hubungi Kami
                </Link>
              </div>
            </div>
            <div className="flex items-center">
              <Link to="/cart" className="relative p-2 text-gray-400 hover:text-gray-500">
                <span className="sr-only">Cart</span>
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                {cart && cart.items && cart.items.length > 0 && (
                  <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-100 transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full">
                    {cart.items.length}
                  </span>
                )}
              </Link>
              
              {isAuthenticated ? (
                <div className="flex items-center ml-4 space-x-4">
                  {isAdmin && (
                    <Link to="/admin" className="text-sm font-medium text-gray-700 hover:text-gray-900">
                      Admin Dashboard
                    </Link>
                  )}
                                    <Link to="/user/profile" className="p-2 text-gray-400 hover:text-gray-500">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <div className="flex items-center ml-4 space-x-4">
                  <Link to="/register" className="text-sm font-medium text-gray-700 hover:text-gray-900">
                    Register
                  </Link>
                  <Link to="/login" className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700">
                    Login
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {showUserSidebar ? children : <Outlet />}
      </main>

      <footer className="bg-white border-t">
        <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Column 1: HomegrownBites */}
            <div>
              <h3 className="text-lg font-semibold text-green-600 mb-4">HomegrownBites</h3>
              <p className="text-gray-600">
                Tempat Berbelanja Buah Segar Hasil Perkebunan Rumahan Milik Kami.
              </p>
            </div>

            {/* Column 2: Quick Links */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Tautan Cepat</h3>
              <ul className="space-y-2">
                <li>
                  <Link to="/products" className="text-gray-600 hover:text-green-600">
                    Produk Kami
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="text-gray-600 hover:text-green-600">
                    Tentang Kami
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="text-gray-600 hover:text-green-600">
                    Hubungi Kami
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 3: Contact Info */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Hubungi Kami</h3>
              <address className="not-italic">
                <p className="text-gray-600 mb-2">Jl. Kuningan Kemirimuka No. 30A</p>
                <p className="text-gray-600 mb-2">Depok, Jawa Barat</p>
                <p className="text-gray-600 mb-2">Telepon: +62 851-7343-1699</p>
                <p className="text-gray-600">Email: info@homegrownbites.com</p>
              </address>
            </div>
          </div>

          <div className="mt-8 border-t border-gray-200 pt-8 md:flex md:items-center md:justify-between">
            <div className="flex space-x-6 md:order-2">
              <Link to="/privacy" className="text-gray-400 hover:text-gray-500">
                Privacy Policy
              </Link>
              <Link to="/terms" className="text-gray-400 hover:text-gray-500">
                Terms of Service
              </Link>
            </div>
            <p className="mt-8 text-base text-gray-400 md:mt-0 md:order-1">
              © 2025 HomegrownBites. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default MainLayout;