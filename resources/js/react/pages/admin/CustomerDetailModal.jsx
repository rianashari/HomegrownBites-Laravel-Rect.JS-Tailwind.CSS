import React from 'react';

const CustomerDetailModal = ({ customer, onClose }) => {
    if (!customer) {
        return null;
    }

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full" id="my-modal">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
                <div className="mt-3 text-center">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">Customer Details</h3>
                    <div className="mt-2 px-7 py-3">
                        <p className="text-sm text-gray-500"><strong>Name:</strong> {customer.name}</p>
                        <p className="text-sm text-gray-500"><strong>Email:</strong> {customer.email}</p>
                        <p className="text-sm text-gray-500"><strong>Joined:</strong> {new Date(customer.created_at).toLocaleDateString()}</p>
                    </div>
                    <div className="mt-4">
                        <h4 className="text-md font-medium text-gray-900">Order History</h4>
                        <div className="mt-2 px-7 py-3">
                            {customer.orders && customer.orders.length > 0 ? (
                                <ul className="divide-y divide-gray-200">
                                    {customer.orders.map(order => (
                                        <li key={order.id} className="py-2">
                                            <p className="text-sm text-gray-500"><strong>Order:</strong> #{order.order_number}</p>
                                            <p className="text-sm text-gray-500"><strong>Status:</strong> {order.status}</p>
                                            <p className="text-sm text-gray-500"><strong>Total:</strong> Rp{new Intl.NumberFormat('id-ID').format(order.total_amount)}</p>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-sm text-gray-500">No orders found.</p>
                            )}
                        </div>
                    </div>
                    <div className="items-center px-4 py-3">
                        <button
                            id="ok-btn"
                            className="px-4 py-2 bg-indigo-500 text-white text-base font-medium rounded-md w-full shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            onClick={onClose}
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CustomerDetailModal;