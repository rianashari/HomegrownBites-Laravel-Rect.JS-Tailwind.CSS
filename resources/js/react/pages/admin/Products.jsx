import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const getImageUrl = (imagePath) => {
    if (!imagePath) {
        return 'https://via.placeholder.com/150';
    }
    return `/storage/${imagePath}`;
};

const AvailabilityStatus = ({ status, onChange }) => {
    const statusStyles = {
        available: 'bg-green-100 text-green-800',
        'pre-order': 'bg-yellow-100 text-yellow-800',
        unavailable: 'bg-red-100 text-red-800',
    };

    return (
        <select 
            value={status}
            onChange={onChange}
            className={`px-3 py-1 rounded-full text-sm font-semibold ${statusStyles[status] || 'bg-gray-100 text-gray-800'}`}
        >
            <option value="available">Available</option>
            <option value="pre-order">Pre-order</option>
            <option value="unavailable">Unavailable</option>
        </select>
    );
};

const initialForm = { name: '', price: '', stock: '', description: '', image: null };

const Products = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [showModal, setShowModal] = useState(false);
    const [modalType, setModalType] = useState('create');
    const [form, setForm] = useState(initialForm);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [deleteId, setDeleteId] = useState(null);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [formError, setFormError] = useState(null);

    const fetchProducts = useCallback(async (page = 1) => {
        try {
            setLoading(true);
            const response = await axios.get(`/api/admin/products?page=${page}`);
            setProducts(response.data.data);
            setCurrentPage(response.data.current_page);
            setLastPage(response.data.last_page);
            setError(null);
        } catch (err) {
            setError('Failed to load products. Please try again later.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchProducts(currentPage);
    }, [currentPage, fetchProducts]);

    const handleAvailabilityChange = async (productId, newStatus) => {
        try {
            await axios.put(`/api/admin/products/${productId}/availability`, { availability_status: newStatus });
            fetchProducts(currentPage);
        } catch (err) {
            setError('Failed to update availability.');
        }
    };

    const openModal = (type, product = null) => {
        setModalType(type);
        setShowModal(true);
        setFormError(null);
        if (type === 'edit' && product) {
            setForm({ name: product.name, price: product.price, stock: product.stock, description: product.description || '', image: null });
            setSelectedProduct(product);
        } else {
            setForm(initialForm);
            setSelectedProduct(null);
        }
    };

    const handleFormChange = (e) => {
        const { name, value, files } = e.target;
        if (name === 'image') {
            setForm((prev) => ({ ...prev, image: files[0] }));
        } else {
            setForm((prev) => ({ ...prev, [name]: value }));
        }
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        setFormError(null);
        const formData = new FormData();
        formData.append('name', form.name);
        formData.append('price', form.price);
        formData.append('stock', form.stock);
        formData.append('description', form.description);
        if (form.image) formData.append('image', form.image);
        try {
            if (modalType === 'create') {
                await axios.post('/api/admin/products', formData);
            } else if (modalType === 'edit' && selectedProduct) {
                await axios.post(`/api/admin/products/${selectedProduct.id}?_method=PUT`, formData);
            }
            setShowModal(false);
            fetchProducts(currentPage);
        } catch (err) {
            setFormError('Failed to save product. Please check your input.');
        }
    };

    const handleDelete = async () => {
        if (!deleteId) return;
        try {
            await axios.delete(`/api/admin/products/${deleteId}`);
            setConfirmDelete(false);
            setDeleteId(null);
            fetchProducts(currentPage);
        } catch (err) {
            setError('Failed to delete product.');
        }
    };

    if (loading) {
        return <div className="flex justify-center items-center h-screen"><div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-gray-900"></div></div>;
    }

    return (
        <div className="container mx-auto p-6 bg-gray-50 min-h-screen">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Products</h1>
                <button onClick={() => openModal('create')} className="bg-indigo-600 text-white px-6 py-2 rounded-lg shadow-md hover:bg-indigo-700 transition-transform transform hover:scale-105">Add Product</button>
            </div>
            {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-4" role="alert">{error}</div>}
            <div className="bg-white shadow-xl rounded-lg overflow-hidden">
                <table className="min-w-full leading-normal">
                    <thead className="bg-gray-100">
                        <tr>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Name</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Price</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Stock</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Availability</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {products.length > 0 ? products.map(product => (
                            <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{product.name}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">Rp{parseFloat(product.price).toLocaleString('id-ID')}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{product.stock}</td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <AvailabilityStatus 
                                        status={product.availability_status}
                                        onChange={(e) => handleAvailabilityChange(product.id, e.target.value)}
                                    />
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                                    <button onClick={() => openModal('edit', product)} className="bg-yellow-500 text-white px-4 py-1 rounded-lg shadow-md hover:bg-yellow-600 transition-transform transform hover:scale-105">Edit</button>
                                    <button onClick={() => { setDeleteId(product.id); setConfirmDelete(true); }} className="bg-red-500 text-white px-4 py-1 rounded-lg shadow-md hover:bg-red-600 transition-transform transform hover:scale-105">Delete</button>
                                </td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan="5" className="text-center py-10 text-gray-500">No products found.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
                <div className="px-5 py-5 bg-white border-t flex flex-col xs:flex-row items-center xs:justify-between">
                    <span className="text-xs xs:text-sm text-gray-900">
                        Showing Page {currentPage} of {lastPage}
                    </span>
                    <div className="inline-flex mt-2 xs:mt-0">
                        <button 
                            onClick={() => fetchProducts(currentPage - 1)} 
                            disabled={currentPage <= 1}
                            className="text-sm bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-2 px-4 rounded-l disabled:opacity-50">
                            Prev
                        </button>
                        <button 
                            onClick={() => fetchProducts(currentPage + 1)} 
                            disabled={currentPage >= lastPage}
                            className="text-sm bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-2 px-4 rounded-r disabled:opacity-50">
                            Next
                        </button>
                    </div>
                </div>
            </div>
            {/* Modal for Create/Edit */}
            {showModal && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-60 z-50 transition-opacity duration-300">
                    <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-lg transform transition-all duration-300 scale-95 hover:scale-100">
                        <h2 className="text-2xl font-bold mb-6 text-gray-800">{modalType === 'create' ? 'Add New Product' : 'Edit Product'}</h2>
                        {formError && <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md mb-4">{formError}</div>}
                        <form onSubmit={handleFormSubmit} className="space-y-6">
                            <div>
                                <label className="block mb-2 font-semibold text-gray-700">Name</label>
                                <input type="text" name="name" value={form.name} onChange={handleFormChange} className="w-full border-gray-300 px-4 py-2 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition" required />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block mb-2 font-semibold text-gray-700">Price</label>
                                    <input type="number" name="price" value={form.price} onChange={handleFormChange} className="w-full border-gray-300 px-4 py-2 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition" required />
                                </div>
                                <div>
                                    <label className="block mb-2 font-semibold text-gray-700">Stock</label>
                                    <input type="number" name="stock" value={form.stock} onChange={handleFormChange} className="w-full border-gray-300 px-4 py-2 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition" required />
                                </div>
                            </div>
                            <div>
                                <label className="block mb-2 font-semibold text-gray-700">Description</label>
                                <textarea name="description" value={form.description} onChange={handleFormChange} className="w-full border-gray-300 px-4 py-2 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition" rows="4" required />
                            </div>
                            <div>
                                <label className="block mb-2 font-semibold text-gray-700">Image</label>
                                <input type="file" name="image" accept="image/*" onChange={handleFormChange} className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100" />
                            </div>
                            <div className="flex justify-end space-x-4 pt-4">
                                <button type="button" onClick={() => setShowModal(false)} className="px-6 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-transform transform hover:scale-105">Cancel</button>
                                <button type="submit" className="px-6 py-2 bg-indigo-600 text-white rounded-lg shadow-md hover:bg-indigo-700 transition-transform transform hover:scale-105">{modalType === 'create' ? 'Add Product' : 'Update Product'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            {/* Delete Confirmation */}
            {confirmDelete && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
                    <div className="bg-white p-6 rounded shadow-lg w-full max-w-sm">
                        <h2 className="text-xl font-bold mb-4">Delete Product</h2>
                        <p>Are you sure you want to delete this product?</p>
                        <div className="flex justify-end mt-4">
                            <button onClick={() => setConfirmDelete(false)} className="mr-2 px-4 py-2 bg-gray-300 rounded hover:bg-gray-400">Cancel</button>
                            <button onClick={handleDelete} className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700">Delete</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Products;