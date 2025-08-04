import React from 'react';

const TransactionStatus = ({ orders }) => {
    return (
        <div className="md:col-span-2 bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Transaction Status</h2>
            <div className="space-y-4">
                {orders ? (
                    orders.length > 0 ? (
                        orders.map(order => (
                            <div key={order.id} className="p-4 border rounded-md flex justify-between items-center">
                                <div>
                                    <p className="font-semibold">Order #{order.order_number}</p>
                                    <p className="text-sm text-gray-500">Total: {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(order.total_amount)}</p>
                                </div>
                                <span className={`capitalize px-3 py-1 text-sm font-semibold rounded-full ${
                                    order.payment_status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                    order.status === 'completed' ? 'bg-green-100 text-green-800' :
                                    order.status === 'processing' ? 'bg-blue-100 text-blue-800' :
                                    order.status === 'declined' ? 'bg-red-100 text-red-800' :
                                    'bg-gray-100 text-gray-800'
                                }`}>
                                    {order.payment_status === 'pending' ? 'pending payment' : order.status}
                                </span>
                            </div>
                        ))
                    ) : (
                        <div className="text-center py-12">
                            <p className="text-gray-500 text-lg mb-4">You have no transactions yet.</p>
                            <a href="/products" className="bg-green-600 text-white py-2 px-6 rounded-md hover:bg-green-700 transition-colors duration-300">Shop Now</a>
                        </div>
                    )
                ) : (
                    <p>Loading orders...</p>
                )}
            </div>
        </div>
    );
};

export default TransactionStatus;