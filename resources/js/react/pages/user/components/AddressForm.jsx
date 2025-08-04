import React, { useState, useEffect } from 'react';

const AddressForm = ({ address, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        name: '',
        address: '',
        city: '',
        state: '',
        postal_code: ''
    });

    const [error, setError] = useState('');

    useEffect(() => {
        if (address) {
            setFormData(address);
        }
    }, [address]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name === 'postal_code') {
            if (!/^[0-9]*$/.test(value)) {
                setError('Postal code must be a number.');
            } else {
                setError('');
            }
        }

        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (error) {
            return;
        }
        onSave(formData);
    };

    return (
                <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-lg mx-auto">
                        <h2 className="text-3xl font-bold text-gray-900 text-center mb-6">{address && address.id ? 'Edit Address' : 'Add a New Address'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                                <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Full Name" className="w-full px-4 py-3 bg-gray-100 border-2 border-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition" />
                                <input type="text" name="address" value={formData.address} onChange={handleChange} placeholder="Street Address" className="w-full px-4 py-3 bg-gray-100 border-2 border-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition" />
                                <input type="text" name="city" value={formData.city} onChange={handleChange} placeholder="City" className="w-full px-4 py-3 bg-gray-100 border-2 border-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition" />
                                <input type="text" name="state" value={formData.state} onChange={handleChange} placeholder="State / Province" className="w-full px-4 py-3 bg-gray-100 border-2 border-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition" />
                                <input type="text" name="postal_code" value={formData.postal_code} onChange={handleChange} placeholder="Postal / Zip Code" className="w-full px-4 py-3 bg-gray-100 border-2 border-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition" />
                                {error && <p className="text-red-500 text-sm">{error}</p>}
                                <div className="flex items-center justify-end space-x-4 pt-4">
                                        <button type="button" onClick={onCancel} className="px-6 py-3 text-gray-600 font-semibold bg-gray-200 rounded-lg hover:bg-gray-300 transition-all duration-300 ease-in-out">Cancel</button>
                                        <button type="submit" className="px-6 py-3 text-white font-semibold bg-green-600 rounded-lg hover:bg-green-700 shadow-md hover:shadow-lg transition-all duration-300 ease-in-out">Save Address</button>
                </div>
            </form>
        </div>
    );
};

export default AddressForm;