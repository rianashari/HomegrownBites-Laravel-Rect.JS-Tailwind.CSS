import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch products from API
  const [filters, setFilters] = useState({
    priceRange: '',
    availability: 'all'
  });

  const [sortBy, setSortBy] = useState('default');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const params = { sort: sortBy };

        // if (filters.priceRange) {
        //   const [minPrice, maxPrice] = filters.priceRange.split('-');
        //   params.min_price = minPrice;
        //   params.max_price = maxPrice;
        // }

        // if (filters.availability !== 'all') {
        //   params.availability = filters.availability;
        // }

        const response = await axios.get('/api/products', { params });
        setProducts(response.data.data);
        setError(null);
      } catch (err) {
        console.error('Error fetching products:', err.response ? err.response.data : err);
        let errorMessage = 'Failed to load products. Please try again later.';
        if (err.response && err.response.data && err.response.data.message) {
          errorMessage = `Error: ${err.response.data.message} in ${err.response.data.file} on line ${err.response.data.line}`;
        }
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [filters, sortBy]);


  
  const priceRanges = [
    { label: 'All', value: '' },
    { label: 'Under Rp150.000', value: '0-150000' },
    { label: 'Rp150.000 to Rp300.000', value: '150000-300000' },
    { label: 'Rp300.000 to Rp500.000', value: '300000-500000' },
    { label: 'Over Rp500.000', value: '500000-9999999' }
  ];

  const handleFilterChange = (filterType, value) => {
    setFilters(prev => ({ ...prev, [filterType]: value }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-baseline justify-between border-b border-gray-200 pb-6">
        <h1 className="text-4xl font-bold tracking-tight text-gray-900">Products</h1>
        <div className="flex items-center">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="ml-2 text-sm font-medium text-gray-700 hover:text-gray-900"
          >
            <option value="default">Featured</option>
            <option value="newest">Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>

      <div className="flex gap-x-8 py-6">
        {/* Filters */}
        <div className="w-64 flex-none">
          <div className="space-y-6">


            {/* Price Filter */}
            <div>
              <h3 className="text-lg font-medium text-gray-900">Price Range</h3>
              <div className="mt-4 space-y-2">
                {priceRanges.map((range) => (
                  <div key={range.value} className="flex items-center">
                    <input
                      type="radio"
                      name="priceRange"
                      value={range.value}
                      checked={filters.priceRange === range.value}
                      onChange={(e) => handleFilterChange('priceRange', e.target.value)}
                      className="h-4 w-4 border-gray-300 text-green-600 focus:ring-green-500"
                    />
                    <label className="ml-3 text-sm text-gray-600">{range.label}</label>
                  </div>
                ))}
              </div>
            </div>

            {/* Availability Filter */}
            <div>
              <h3 className="text-lg font-medium text-gray-900">Availability</h3>
              <div className="mt-4 space-y-2">
                <div className="flex items-center">
                  <input
                    type="radio"
                    name="availability"
                    value="all"
                    checked={filters.availability === 'all'}
                    onChange={(e) => handleFilterChange('availability', e.target.value)}
                    className="h-4 w-4 border-gray-300 text-green-600 focus:ring-green-500"
                  />
                  <label className="ml-3 text-sm text-gray-600">All</label>
                </div>
                <div className="flex items-center">
                  <input
                    type="radio"
                    name="availability"
                    value="available"
                    checked={filters.availability === 'available'}
                    onChange={(e) => handleFilterChange('availability', e.target.value)}
                    className="h-4 w-4 border-gray-300 text-green-600 focus:ring-green-500"
                  />
                  <label className="ml-3 text-sm text-gray-600">In Stock</label>
                </div>
                <div className="flex items-center">
                  <input
                    type="radio"
                    name="availability"
                    value="pre-order"
                    checked={filters.availability === 'pre-order'}
                    onChange={(e) => handleFilterChange('availability', e.target.value)}
                    className="h-4 w-4 border-gray-300 text-green-600 focus:ring-green-500"
                  />
                  <label className="ml-3 text-sm text-gray-600">Pre-order</label>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Product Grid */}
        <div className="flex-1">
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <p className="text-gray-500">Loading products...</p>
            </div>
          ) : error ? (
            <div className="flex justify-center items-center h-64">
              <p className="text-red-500">{error}</p>
            </div>
          ) : products.length === 0 ? (
            <div className="flex justify-center items-center h-64">
              <p className="text-gray-500">No products found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-y-10 gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <Link key={product.id} to={`/products/${product.id}`} className="group">
                  <div className="aspect-w-1 aspect-h-1 w-full overflow-hidden rounded-lg bg-gray-200">
                    {product.image_url ? (
                      <img 
                        src={product.image_url} 
                        alt={product.name} 
                        className="w-full h-64 object-cover"
                      />
                    ) : (
                      <div className="w-full h-64 bg-gray-200 flex items-center justify-center text-gray-500">
                        [No Image]
                      </div>
                    )}
                  </div>
                  <div className="mt-4">
                    <div className="flex justify-between">
                      <h3 className="text-sm text-gray-700">{product.name}</h3>
                      <p className="text-sm font-medium text-gray-900">Rp{parseFloat(product.price).toLocaleString('id-ID')}</p>
                    </div>
                    <p className="mt-1 text-sm text-gray-500">
                      {product.availability_status === 'available' ? 'Available' : 'Pre-order'}
                    </p>
                    {product.reviews && (
                      <div className="mt-2 flex items-center">
                        <div className="flex items-center">
                          {[...Array(5)].map((_, i) => {
                            const rating = product.reviews.length > 0 
                              ? product.reviews.reduce((sum, review) => sum + review.rating, 0) / product.reviews.length 
                              : 0;
                            return (
                              <svg
                                key={i}
                                className={`h-4 w-4 ${i < Math.floor(rating) ? 'text-yellow-400' : 'text-gray-200'}`}
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                              </svg>
                            );
                          })}
                        </div>
                        <p className="ml-2 text-sm text-gray-500">({product.reviews.length})</p>
                      </div>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Products;