import React, { useEffect, useState } from 'react';
import axios from 'axios';
import StatusDropdown from '../../components/StatusDropdown';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/admin/orders')
      .then(response => {
        console.log('API response for orders:', response.data); // Debugging line
        // Map only the required fields from the backend
        const mappedOrders = (response.data || []).map(order => ({
          order_number: order.order_number,
          total_amount: order.total_amount,
          payment_method: order.payment_method,
          status: order.status,
          transfer_status: order.transfer_status || 'pending' // default to pending
        }));
        setOrders(mappedOrders);
      })
      .catch(error => {
        console.error('Error fetching orders:', error);
        setOrders([]);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const statusOptions = [
    { value: 'pending', label: 'Pending' },
    { value: 'processing', label: 'Processing' },
    { value: 'shipped', label: 'Shipped' },
    { value: 'delivered', label: 'Delivered' },
    { value: 'cancelled', label: 'Cancelled' }
  ];

  const paymentStatusOptions = [
    { value: 'pending', label: 'Pending' },
    { value: 'waiting_validation', label: 'Waiting for Validation' },
    { value: 'paid', label: 'Paid' },
    { value: 'unsuccessful', label: 'Payment Unsuccessful' },
  ];

  const statusStyles = {
    pending: 'bg-yellow-100 text-yellow-800',
    processing: 'bg-blue-100 text-blue-800',
    shipped: 'bg-indigo-100 text-indigo-800',
    delivered: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
    waiting_validation: 'bg-orange-100 text-orange-800',
    paid: 'bg-green-100 text-green-800',
    unsuccessful: 'bg-red-100 text-red-800',
  };

  const handleStatusChange = (order_number, newStatus) => {
    axios.put(`/api/admin/orders/${order_number}/status`, { status: newStatus })
      .then(() => {
        setOrders(orders => orders.map(order =>
          order.order_number === order_number ? { ...order, status: newStatus } : order
        ));
      })
      .catch(error => {
        alert('Failed to update status');
        console.error('Error updating status:', error);
      });
  };

  const handlePaymentStatusChange = (order_number, newStatus) => {
    axios.put(`/api/admin/orders/${order_number}/transfer-status`, { transfer_status: newStatus })
      .then(() => {
        setOrders(orders => orders.map(order =>
          order.order_number === order_number ? { ...order, transfer_status: newStatus } : order
        ));
      })
      .catch(error => {
        alert('Failed to update payment status');
        console.error('Error updating payment status:', error);
      });
  };

  if (loading) {
    return <div className="flex justify-center items-center h-screen"><div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-gray-900"></div></div>;
  }

  return (
    <div>
      <table className="table">
        <thead>
          <tr>
            <th>Order Number</th>
            <th>Total Amount</th>
            <th>Payment Method</th>
            <th>Status</th>
            <th>Payment Status</th>
          </tr>
        </thead>
        <tbody>
          {orders.length === 0 ? (
            <tr>
              <td colSpan="4" className="text-center">No orders found.</td>
            </tr>
          ) : (
            orders.map((order, idx) => (
              <tr key={idx}>
                <td>{order.order_number}</td>
                <td>{order.total_amount}</td>
                <td>{order.payment_method}</td>
                <td>
                  <StatusDropdown
                    status={order.status}
                    options={statusOptions}
                    onChange={e => handleStatusChange(order.order_number, e.target.value)}
                    statusStyles={statusStyles}
                  />
                </td>
                <td>
                  <StatusDropdown
                    status={order.transfer_status}
                    options={paymentStatusOptions}
                    onChange={e => handlePaymentStatusChange(order.order_number, e.target.value)}
                    statusStyles={statusStyles}
                  />
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};