import React, { useState, useEffect } from 'react';
import { useCart } from '../contexts/CartContext';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';

const PaymentConfirmation = () => {
    const [searchParams] = useSearchParams();
    const orderNumber = searchParams.get('order_number');
    const navigate = useNavigate();
    const [order, setOrder] = useState(null);
    const [error, setError] = useState('');
    const [timeLeft, setTimeLeft] = useState(3600);
    const [isPaid, setIsPaid] = useState(false);
    const { restoreCart } = useCart();

    useEffect(() => {
        const fetchOrder = async () => {
            try {
                const { data } = await axios.get(`/api/orders/${orderNumber}`);
                console.log('Data received from API:', data); // Debugging line
                setOrder(data);
            } catch (error) {
                setError('Failed to fetch order details. Please check the order number and try again.');
            }
        };

        if (orderNumber) {
            fetchOrder();
        } else {
            setError('No order number specified.');
        }
    }, [orderNumber]);

    useEffect(() => {
        const checkStatus = setInterval(async () => {
            if (orderNumber) {
                try {
                    const { data } = await axios.get(`/api/orders/${orderNumber}`);
                    if (data.status !== 'pending') {
                        setIsPaid(true);
                        clearInterval(checkStatus);
                    }
                } catch (error) {
                    console.error('Error checking order status:', error);
                }
            }
        }, 5000); // Poll every 5 seconds

        return () => clearInterval(checkStatus);
    }, [orderNumber]);

    useEffect(() => {
        if (timeLeft === 0) {
            return;
        }
        const timer = setInterval(() => {
            setTimeLeft(timeLeft - 1);
        }, 1000);
        return () => clearInterval(timer);
    }, [timeLeft]);

    const handleCancelPayment = async () => {
        try {
            await axios.post(`/api/orders/${orderNumber}/cancel`);
            restoreCart();
            navigate('/dashboard');
        } catch (error) {
            console.error('Failed to cancel payment', error);
        }
    };

    const handleConfirmPayment = async () => {
        try {
            await axios.post(`/api/orders/${orderNumber}/confirm-payment`);
            toast.success('Payment confirmation submitted!');
            setTimeout(() => {
                navigate(`/payment-pending?order_number=${orderNumber}`);
            }, 1000); // Delay to allow toast to be seen
        } catch (error) {
            console.error('Failed to confirm payment', error);
            toast.error('Failed to confirm payment. Please try again.');
            setError('Failed to confirm payment. Please try again.');
        }
    };

    const formatTime = (seconds) => {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}:${remainingSeconds < 10 ? '0' : ''}${remainingSeconds}`;
    };

    if (isPaid) {
        return (
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="bg-white shadow-lg rounded-lg p-8 max-w-2xl mx-auto text-center">
                    <h1 className="text-2xl font-bold text-green-600 mb-4">Payment Successful!</h1>
                    <p className="text-gray-600">Your order is now being processed.</p>
                    <Link to="/dashboard" className="text-blue-500 hover:underline mt-4 inline-block">View Your Orders</Link>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="bg-white shadow-lg rounded-lg p-8 max-w-2xl mx-auto text-center">
                    <h1 className="text-2xl font-bold text-red-600 mb-4">Error</h1>
                    <p className="text-gray-600">{error}</p>
                    <Link to="/" className="text-blue-500 hover:underline mt-4 inline-block">Go to Homepage</Link>
                </div>
            </div>
        );
    }

    return (
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <Toaster />
            <div className="bg-white shadow-lg rounded-lg p-8 max-w-2xl mx-auto">
                <h1 className="text-2xl font-bold text-gray-900 mb-2">Payment Confirmation</h1>
                <p className="text-gray-600 mb-6">Please complete your payment within the time limit.</p>

                                <div className="text-center bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-6 flex items-center justify-center" role="alert">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <strong className="font-bold">Time Remaining: </strong>
                    <span className="block sm:inline ml-1">{formatTime(timeLeft)}</span>
                </div>

                <div className="border-t border-gray-200 pt-6 mb-6">
                    <h2 className="text-xl font-semibold text-gray-800 mb-4">Invoice #{order ? order.order_number : '...'}</h2>
                    <div className="space-y-2">
                        {order && Array.isArray(order.items) && order.items.map(item => (
                            <div key={item.id} className="flex justify-between">
                                <span className="text-gray-600">{item.name} x {item.quantity}</span>
                                <span className="text-gray-800 font-medium">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(item.price * item.quantity)}</span>
                            </div>
                        ))}
                        <div className="flex justify-between font-bold border-t pt-2 mt-2">
                            <span className="text-gray-900">Total Amount</span>
                            <span className="text-gray-900">{order ? new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(order.total_amount) : '...'}</span>
                        </div>
                    </div>
                </div>

                <div className="border-t border-gray-200 pt-6 mb-6">
                    <h2 className="text-xl font-semibold text-gray-800 mb-4">Shipping Address</h2>
                    {order && order.shipping_address && (
                        <div className="bg-gray-50 p-4 rounded-lg">
                            <p className="font-semibold">{order.shipping_address.full_name}</p>
                            <p>{order.shipping_address.address}</p>
                            <p>{order.shipping_address.city}, {order.shipping_address.postal_code}</p>
                            <p>{order.shipping_address.phone_number}</p>
                        </div>
                    )}
                </div>

                <div className="border-t border-gray-200 pt-6 mb-6">
                    <h2 className="text-xl font-semibold text-gray-800 mb-4">Payment Instructions</h2>
                    <div className="bg-gray-50 p-4 rounded-lg">
                        <p className="font-semibold">Payment Method: <span className="capitalize">{order ? order.payment_method.replace('_', ' ') : '...'}</span></p>
                        {order && order.payment_method === 'bank_transfer' && (
                            <div className="mt-4 p-4 border rounded-lg bg-gray-100">
                                <h3 className="font-semibold text-gray-800">Bank Transfer Details</h3>
                                <p className="text-gray-600">Bank Name: Dummy Bank</p>
                                <p className="text-gray-600">Account Number: 123-456-7890</p>
                                <p className="text-gray-600">Account Name: HomegrownBites</p>
                            </div>
                        )}
                        {order && order.payment_method === 'qris' && (
                            <div className="mt-4 p-4 border rounded-lg bg-gray-100 text-center">
                                <h3 className="font-semibold text-gray-800">Scan QRIS Code</h3>
                                <img src="/images/dummy-qris.png" alt="QRIS Code" className="w-48 h-48 mx-auto mt-2" />
                            </div>
                        )}
                    </div>
                </div>

                <div className="flex justify-between items-center">
                    <button onClick={handleCancelPayment} className="bg-red-600 text-white py-2 px-6 rounded-md font-semibold hover:bg-red-700">
                        Cancel Payment
                    </button>
                    <button onClick={handleConfirmPayment} className="bg-green-600 text-white py-2 px-6 rounded-md font-semibold hover:bg-green-700">
                        Confirm Payment
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PaymentConfirmation;