import React, { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const PaymentPending = () => {
    const [searchParams] = useSearchParams();
    const orderNumber = searchParams.get('order_number');
    const navigate = useNavigate();
    const [order, setOrder] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchOrder = async () => {
            try {
                const { data } = await axios.get(`/api/orders/${orderNumber}`);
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

    // Poll untuk mengecek status pembayaran setiap 10 detik
    useEffect(() => {
        const checkPaymentStatus = setInterval(async () => {
            if (orderNumber) {
                try {
                    const { data } = await axios.get(`/api/orders/${orderNumber}`);
                    // Jika admin sudah memvalidasi pembayaran (transfer_status = 'paid')
                    if (data.transfer_status === 'paid') {
                        clearInterval(checkPaymentStatus);
                        navigate(`/payment-successful?order_number=${orderNumber}`);
                    }
                } catch (error) {
                    console.error('Error checking payment status:', error);
                }
            }
        }, 10000); // Poll setiap 10 detik

        return () => clearInterval(checkPaymentStatus);
    }, [orderNumber, navigate]);

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="bg-white shadow-lg rounded-lg p-8 max-w-md mx-auto text-center">
                    <h1 className="text-2xl font-bold text-red-600 mb-4">Error</h1>
                    <p className="text-gray-600">{error}</p>
                    <Link to="/" className="text-blue-500 hover:underline mt-4 inline-block">Go to Homepage</Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <div className="bg-white shadow-2xl rounded-2xl p-10 max-w-lg mx-auto text-center">
                {/* Icon Loading/Pending */}
                <div className="mx-auto bg-yellow-100 rounded-full h-24 w-24 flex items-center justify-center mb-6">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-yellow-600 animate-spin" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                </div>

                <h1 className="text-3xl font-extrabold text-gray-800 mb-3">Menunggu Validasi Pembayaran</h1>
                <p className="text-gray-600 mb-4">
                    Pembayaran Anda untuk pesanan <span className="font-semibold text-gray-800">#{orderNumber}</span> sedang diverifikasi oleh tim kami.
                </p>
                
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                    <div className="flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-yellow-600 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <p className="text-yellow-800 text-sm">
                            Proses validasi biasanya memakan waktu 1-24 jam. Anda akan otomatis diarahkan ke halaman sukses setelah pembayaran divalidasi.
                        </p>
                    </div>
                </div>

                {order && (
                    <div className="bg-gray-50 rounded-lg p-4 mb-6 text-left">
                        <h3 className="font-semibold text-gray-800 mb-2">Detail Pesanan:</h3>
                        <div className="text-sm text-gray-600 space-y-1">
                            <p><span className="font-medium">Nomor Pesanan:</span> {order.order_number}</p>
                            <p><span className="font-medium">Total Pembayaran:</span> {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(order.total_amount)}</p>
                            <p><span className="font-medium">Metode Pembayaran:</span> <span className="capitalize">{order.payment_method?.replace('_', ' ')}</span></p>
                        </div>
                    </div>
                )}

                <div className="space-y-3">
                    <Link 
                        to={`/user/orders`} 
                        className="block w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 transition-colors duration-300"
                    >
                        Lihat Semua Pesanan
                    </Link>
                    <Link 
                        to="/" 
                        className="block w-full bg-gray-200 text-gray-800 py-3 px-6 rounded-lg font-semibold hover:bg-gray-300 transition-colors duration-300"
                    >
                        Kembali ke Beranda
                    </Link>
                </div>

                <p className="text-xs text-gray-500 mt-6">
                    Halaman ini akan otomatis memperbarui status pembayaran Anda.
                </p>
            </div>
        </div>
    );
};

export default PaymentPending;