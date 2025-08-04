import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import LoadingSpinner from '../components/LoadingSpinner';

const ProductCard = ({ product }) => {
    const cardClass = product.availability_status !== 'available' ? 'bg-gray-200' : 'bg-white';

    return (
        <Link to={`/products/${product.id}`} className={`border rounded-lg p-4 shadow-lg ${cardClass} block`}>
            <img src={`/storage/${product.image_path}`} alt={product.name} className="w-full h-48 object-cover rounded-t-lg" />
            <div className="p-4">
                <h3 className="text-xl font-bold">{product.name}</h3>
                <p className="text-gray-600">{product.description}</p>
                <div className="flex justify-between items-center mt-4">
                    <span className="text-lg font-semibold">Rp{product.price}</span>
                    <span className={`text-sm font-medium px-2 py-1 rounded-full ${product.availability_status === 'available' ? 'bg-green-200 text-green-800' : 'bg-yellow-200 text-yellow-800'}`}>
                        {product.availability_status.replace('-', ' ')}
                    </span>
                </div>
            </div>
        </Link>
    );
};

const ProductsPage = () => {
    const [products, setProducts] = useState({ available: [], 'pre-order': [], unavailable: [] });
    const [loading, setLoading] = useState(true);
    const [availabilityFilter, setAvailabilityFilter] = useState('all');

    useEffect(() => {
        const fetchProducts = async () => {
            setLoading(true);
            try {
                const params = { availability_status: availabilityFilter };
                const response = await axios.get('/api/all-products', { params });
                if (availabilityFilter === 'all') {
                    setProducts(response.data);
                } else {
                    setProducts({ available: [], 'pre-order': [], unavailable: [], [availabilityFilter]: response.data });
                }
            } catch (error) {
                console.error('Failed to fetch products:', error);
            }
            setLoading(false);
        };

        fetchProducts();
    }, [availabilityFilter]);

    const handleFilterChange = (event) => {
        setAvailabilityFilter(event.target.value);
    };

    if (loading) {
        return <div className="flex justify-center items-center h-screen"><LoadingSpinner /></div>;
    }

    return (
        <div className="container mx-auto py-8">
            <h1 className="text-4xl font-bold text-center mb-12">All Products</h1>

            <div className="flex justify-center mb-8">
                <div className="p-4 rounded-lg bg-gray-50 shadow-sm">
                    <h3 className="text-lg font-semibold text-gray-800 mb-3">Availability</h3>
                    <div className="flex items-center space-x-6">
                        <div className="flex items-center">
                            <input
                                type="radio"
                                id="all"
                                name="availability"
                                value="all"
                                checked={availabilityFilter === 'all'}
                                onChange={handleFilterChange}
                                className="h-4 w-4 text-green-600 border-gray-300 focus:ring-green-500 cursor-pointer"
                            />
                            <label htmlFor="all" className="ml-2 block text-sm font-medium text-gray-700 cursor-pointer">
                                All
                            </label>
                        </div>
                        <div className="flex items-center">
                            <input
                                type="radio"
                                id="available"
                                name="availability"
                                value="available"
                                checked={availabilityFilter === 'available'}
                                onChange={handleFilterChange}
                                className="h-4 w-4 text-green-600 border-gray-300 focus:ring-green-500 cursor-pointer"
                            />
                            <label htmlFor="available" className="ml-2 block text-sm font-medium text-gray-700 cursor-pointer">
                                In Stock
                            </label>
                        </div>
                        <div className="flex items-center">
                            <input
                                type="radio"
                                id="pre-order"
                                name="availability"
                                value="pre-order"
                                checked={availabilityFilter === 'pre-order'}
                                onChange={handleFilterChange}
                                className="h-4 w-4 text-green-600 border-gray-300 focus:ring-green-500 cursor-pointer"
                            />
                            <label htmlFor="pre-order" className="ml-2 block text-sm font-medium text-gray-700 cursor-pointer">
                                Pre-order
                            </label>
                        </div>
                    </div>
                </div>
            </div>

            {(availabilityFilter === 'all' || availabilityFilter === 'available') && products.available && products.available.length > 0 && (
                <section id="available-products">
                    <h2 className="text-3xl font-semibold mb-6">Available Now</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {products.available.map(product => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                </section>
            )}

            {(availabilityFilter === 'all' || availabilityFilter === 'pre-order') && products['pre-order'] && products['pre-order'].length > 0 && (
                <section id="pre-order-products" className="mt-12">
                    <h2 className="text-3xl font-semibold mb-6">Pre-Order</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {products['pre-order'].map(product => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                </section>
            )}

            {availabilityFilter === 'all' && products.unavailable && products.unavailable.length > 0 && (
                <section id="unavailable-products" className="mt-12">
                    <h2 className="text-3xl font-semibold mb-6">Not Available</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {products.unavailable.map(product => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
};

export default ProductsPage;