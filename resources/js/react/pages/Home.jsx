import { Link } from "react-router-dom";
import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Home = () => {
    const [featuredProducts, setFeaturedProducts] = useState([]);
    const [availabilityFilter, setAvailabilityFilter] = useState('all');

    useEffect(() => {
        const fetchFeaturedProducts = async () => {
            try {
                const response = await axios.get('/api/featured-products');
                setFeaturedProducts(response.data);
            } catch (error) {
                console.error('Failed to fetch featured products:', error);
            }
        };

        fetchFeaturedProducts();
    }, []);

    const handleFilterChange = (event) => {
        setAvailabilityFilter(event.target.value);
    };

    const filteredProducts = featuredProducts.filter(product => {
        if (availabilityFilter === 'all') return true;
        return product.availability_status === availabilityFilter;
    });

    return (
        <div className="space-y-12">
            {/* Hero Section */}
            <div className="relative">
                <div className="absolute inset-0 bg-green-600 opacity-60"></div>
                <div className="relative bg-green-600 py-24 px-4 sm:px-6 lg:px-8 flex items-center justify-center text-center">
                    <div className="max-w-3xl">
                        <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl md:text-6xl">
                            Segar dari Petani Lokal Langsung ke Meja Anda
                        </h1>
                        <p className="mt-6 text-xl text-white">
                            Dukung petani lokal dan nikmati hasil panen segar
                            yang diantar langsung ke pintu rumah Anda.
                        </p>
                        <div className="mt-10">
                            <Link
                                to="/products"
                                className="inline-block bg-white py-3 px-8 rounded-md font-medium text-green-600 hover:bg-gray-50"
                            >
                                Shop Now
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            {/* Featured Products */}
            <div className="max-w-2xl mx-auto py-16 px-4 sm:py-24 sm:px-6 lg:max-w-7xl lg:px-8">
                <div className="flex justify-between items-center mb-8">
                    <h2 className="text-3xl font-extrabold text-gray-900">
                        Produk Unggulan
                    </h2>
                    <div className="flex items-center space-x-4">
                        <span className="text-sm font-medium text-gray-700">Filter:</span>
                        <div className="flex items-center space-x-2">
                            <label className="flex items-center space-x-1 cursor-pointer">
                                <input type="radio" name="availability" value="all" checked={availabilityFilter === 'all'} onChange={handleFilterChange} className="form-radio h-4 w-4 text-green-600" />
                                <span className="text-sm">All</span>
                            </label>
                            <label className="flex items-center space-x-1 cursor-pointer">
                                <input type="radio" name="availability" value="available" checked={availabilityFilter === 'available'} onChange={handleFilterChange} className="form-radio h-4 w-4 text-green-600" />
                                <span className="text-sm">In Stock</span>
                            </label>
                            <label className="flex items-center space-x-1 cursor-pointer">
                                <input type="radio" name="availability" value="pre-order" checked={availabilityFilter === 'pre-order'} onChange={handleFilterChange} className="form-radio h-4 w-4 text-green-600" />
                                <span className="text-sm">Pre-order</span>
                            </label>
                        </div>
                    </div>
                </div>
                <div className="grid grid-cols-1 gap-y-10 gap-x-6 sm:grid-cols-2 lg:grid-cols-3 xl:gap-x-8">
                    {filteredProducts.map((product) => (
                        <Link key={product.id} to={`/products/${product.id}`} className="group block">
                            <div className="bg-white rounded-lg shadow-md overflow-hidden transform transition-transform duration-300 hover:scale-105">
                                <div className="relative">
                                    <img src={`/storage/${product.image_path}`} alt={product.name} className="w-full h-48 object-cover" />
                                </div>
                                <div className="p-4">
                                    <h3 className="text-lg font-semibold text-gray-800 truncate">{product.name}</h3>
                                    <p className="text-sm text-gray-500 mt-1 h-10 overflow-hidden">{product.description}</p>
                                    <div className="mt-4 flex items-center justify-between">
                                        <p className="text-lg font-bold text-green-600">IDR {new Intl.NumberFormat('id-ID').format(product.price)}</p>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>

            {/* Features Section */}
            <div className="bg-gray-50 py-16 sm:py-24">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="max-w-2xl mx-auto text-center">
                        <h2 className="text-3xl font-extrabold text-gray-900">
                            Kenapa Memilih HomegrownBites?
                        </h2>
                    </div>
                    <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
                        <div className="text-center">
                            <div className="flex items-center justify-center h-12 w-12 rounded-md bg-green-600 text-white mx-auto">
                                <svg
                                    className="h-6 w-6"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M5 13l4 4L19 7"
                                    />
                                </svg>
                            </div>
                            <h3 className="mt-6 text-lg font-medium text-gray-900">
                                Fresh & Local
                            </h3>
                            <p className="mt-2 text-base text-gray-500">
                                Semua produk kami berasal dari perkebunan sendiri
                            </p>
                        </div>

                        <div className="text-center">
                            <div className="flex items-center justify-center h-12 w-12 rounded-md bg-green-600 text-white mx-auto">
                                <svg
                                    className="h-6 w-6"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                                    />
                                </svg>
                            </div>
                            <h3 className="mt-6 text-lg font-medium text-gray-900">
                                Fast Delivery
                            </h3>
                            <p className="mt-2 text-base text-gray-500">
                                Pengiriman pada hari yang sama untuk pesanan yang dipesan sebelum pukul 15.00.
                            </p>
                        </div>

                        <div className="text-center">
                            <div className="flex items-center justify-center h-12 w-12 rounded-md bg-green-600 text-white mx-auto">
                                <svg
                                    className="h-6 w-6"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"
                                    />
                                </svg>
                            </div>
                            <h3 className="mt-6 text-lg font-medium text-gray-900">
                                Quality Guaranteed
                            </h3>
                            <p className="mt-2 text-base text-gray-500">
                                Jaminan kepuasan 100% atau uang Anda kembali.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Newsletter Section */}
            <div className="bg-white py-16 sm:py-24">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="relative rounded-2xl bg-green-600 py-10 px-6 sm:py-16 sm:px-12 lg:p-20">
                        <div className="relative lg:flex lg:items-center">
                            <div className="lg:w-0 lg:flex-1">
                                <h2 className="text-3xl font-extrabold tracking-tight text-white">
                                    Berlangganan neswlatter kami
                                </h2>
                                <p className="mt-4 max-w-3xl text-lg text-green-100">
                                    Dapatkan informasi terbaru tentang produk baru, penawaran musiman,
                                    dan tips bertani.
                                </p>
                            </div>
                            <div className="mt-12 sm:w-full sm:max-w-md lg:mt-0 lg:ml-8 lg:flex-1">
                                <form className="sm:flex">
                                    <input
                                        type="email"
                                        className="w-full rounded-md border-white px-5 py-3 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-green-700"
                                        placeholder="Masukan email anda"
                                    />
                                    <button
                                        type="submit"
                                        className="mt-3 w-full rounded-md border border-transparent bg-green-800 px-5 py-3 text-base font-medium text-white hover:bg-green-900 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-green-700 sm:mt-0 sm:ml-3 sm:w-auto sm:flex-shrink-0"
                                    >
                                        Berlangganan
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Home;
