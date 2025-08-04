import React from 'react';

const AddressList = ({ addresses, setEditingAddress, handleAddressAction, openModalForCreate }) => {
    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-gray-800">Address List</h2>
                <button onClick={openModalForCreate} className="bg-gray-800 text-white py-2 px-4 rounded-md hover:bg-gray-900">Add New Address</button>
            </div>
            <div className="space-y-4">
                {addresses.length > 0 ? addresses.map(address => (
                    <div key={address.id} className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow duration-300">
                        <div className="flex justify-between items-start">
                            <div>
                                <h3 className="text-lg font-semibold text-gray-800">{address.name}</h3>
                                <p className="text-sm text-gray-500 mt-1">{`${address.address}, ${address.city}, ${address.state}, ${address.postal_code}`}</p>
                            </div>
                            <div className="flex space-x-3">
                                <button onClick={() => setEditingAddress(address)} className="text-indigo-600 hover:text-indigo-800 transition-colors duration-300">Edit</button>
                                <button onClick={() => handleAddressAction('delete', address)} className="text-red-600 hover:text-red-800 transition-colors duration-300">Delete</button>
                            </div>
                        </div>
                    </div>
                )) : <p className="text-gray-500">No addresses found. Add a new one to get started!</p>}
            </div>
        </div>
    );
};

export default AddressList;