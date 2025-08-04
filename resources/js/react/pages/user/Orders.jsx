import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import LoadingSpinner from '../../components/LoadingSpinner';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const navigate = useNavigate();

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(parseFloat(amount));
  };

  const handlePaymentAction = (order) => {
    if (order.transfer_status === 'pending') {
      // User belum melakukan pembayaran, arahkan ke payment confirmation
      navigate(`/payment-confirmation?order_number=${order.order_number}`);
    } else if (order.transfer_status === 'waiting_validation') {
      // User sedang menunggu validasi admin, arahkan ke payment pending
      navigate(`/payment-pending?order_number=${order.order_number}`);
    }
    // Tidak ada handling untuk 'unsuccessful' dan 'paid' karena tidak ada tombol
  };

  const getPaymentButtonText = (transferStatus) => {
    switch (transferStatus) {
      case 'pending':
        return 'Lakukan Pembayaran';
      case 'waiting_validation':
        return 'Lihat Status Pembayaran';
      case 'unsuccessful':
        return null; // Tidak tampilkan tombol jika pembayaran gagal
      case 'paid':
        return null; // Tidak tampilkan tombol jika sudah paid
      default:
        return null;
    }
  };

  const getPaymentStatusText = (transferStatus) => {
    switch (transferStatus) {
      case 'pending':
        return 'Belum Dibayar';
      case 'waiting_validation':
        return 'Menunggu Validasi';
      case 'paid':
        return 'Sudah Dibayar';
      case 'unsuccessful':
        return 'Pembayaran Gagal';
      default:
        return 'Status Tidak Diketahui';
    }
  };

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await axios.get('/api/orders');
        setOrders(response.data);
      } catch (error) {
        console.error('Failed to fetch orders:', error);
      }
      setLoading(false);
    };

    fetchOrders();
  }, []);

  const filteredAndSortedOrders = [...orders].sort((a, b) => {
      return new Date(b.created_at) - new Date(a.created_at);
    });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">My Orders</h1>
        <p className="mt-1 text-sm text-gray-500">View and track your orders</p>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64"><LoadingSpinner /></div>
      ) : (
        <>
          {/* Orders List */}
          <div className="bg-white shadow rounded-lg overflow-hidden">
            <div className="divide-y divide-gray-200">
              {filteredAndSortedOrders.length === 0 ? (
                <div className="p-6 text-center">
                  <p className="text-gray-500">You have no orders yet.</p>
                  <Link
                    to="/products"
                    className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                  >
                    Start Shopping
                  </Link>
                </div>
              ) : (
                filteredAndSortedOrders.map((order) => (
                <div key={order.id} className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{order.order_number}</p>
                      <p className="text-sm text-gray-500">{new Date(order.created_at).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">{formatCurrency(order.total_amount)}</p>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          order.status === 'completed'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </span>
                    </div>
                  </div>
                  <div className="mt-4">
                    <p className="text-sm text-gray-500">
                      {order.item_count} items
                    </p>
                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="text-sm font-medium text-green-600 hover:text-green-500"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              )))
              }
            </div>
          </div>
        </>
      )}




      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full m-4">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-xl font-semibold">Order Details - {selectedOrder.order_number}</h2>
                <p className="text-sm text-gray-500 mt-1">Placed on {new Date(selectedOrder.created_at).toLocaleDateString()}</p>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="text-gray-400 hover:text-gray-500"
              >
                <span className="sr-only">Close</span>
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="border-t border-gray-200 pt-4">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Item</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {selectedOrder.order_items.map((item, index) => (
                    <tr key={index}>
                      <td className="px-4 py-2 text-sm text-gray-900">{item.product.name}</td>
                      <td className="px-4 py-2 text-sm text-gray-500">{item.quantity}</td>
                      <td className="px-4 py-2 text-sm text-gray-500">{formatCurrency(item.unit_price)}</td>
                      <td className="px-4 py-2 text-sm text-gray-500">
                        {formatCurrency(item.quantity * item.unit_price)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-6 flex justify-between items-center border-t border-gray-200 pt-4">
              <div className="flex flex-col space-y-2">
                <div>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      selectedOrder.status === 'delivered'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}
                  >
                    {selectedOrder.status.charAt(0).toUpperCase() + selectedOrder.status.slice(1)}
                  </span>
                </div>
                <div>
                  <span className="text-sm text-gray-500">Status Pembayaran: </span>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      selectedOrder.transfer_status === 'paid'
                        ? 'bg-green-100 text-green-800'
                        : selectedOrder.transfer_status === 'waiting_validation'
                        ? 'bg-blue-100 text-blue-800'
                        : selectedOrder.transfer_status === 'unsuccessful'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}
                  >
                    {getPaymentStatusText(selectedOrder.transfer_status)}
                  </span>
                </div>
                {getPaymentButtonText(selectedOrder.transfer_status) && (
                  <button
                    onClick={() => handlePaymentAction(selectedOrder)}
                    className={`inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                      selectedOrder.transfer_status === 'pending'
                        ? 'bg-green-600 hover:bg-green-700 focus:ring-green-500'
                        : selectedOrder.transfer_status === 'waiting_validation'
                        ? 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500'
                        : selectedOrder.transfer_status === 'unsuccessful'
                        ? 'bg-red-600 hover:bg-red-700 focus:ring-red-500'
                        : 'bg-gray-600 hover:bg-gray-700 focus:ring-gray-500'
                    }`}
                  >
                    {getPaymentButtonText(selectedOrder.transfer_status)}
                  </button>
                )}
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">Order Total</p>
                <p className="text-lg font-medium text-gray-900">
                  {formatCurrency(selectedOrder.total_amount)}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;