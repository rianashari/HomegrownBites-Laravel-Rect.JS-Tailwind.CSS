import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';

const PaymentSuccessful = () => {
    const [searchParams] = useSearchParams();
    const orderNumber = searchParams.get('order_number');

    return (
        <div className="min-h-screen bg-white flex items-center justify-center">
            <div className="bg-white shadow-2xl rounded-2xl p-10 max-w-md mx-auto text-center transform transition-all hover:scale-105">
                <div className="mx-auto bg-green-100 rounded-full h-24 w-24 flex items-center justify-center mb-6">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                </div>
                <h1 className="text-3xl font-extrabold text-gray-800 mb-3">Payment Successful!</h1>
                <p className="text-gray-500 mb-8">Your order <span className="font-semibold text-gray-700">#{orderNumber}</span> has been confirmed and is now being processed.</p>
                <Link to={`/user/orders`} className="bg-green-600 text-white py-3 px-8 rounded-full font-semibold hover:bg-green-700 transition-colors duration-300 shadow-lg">
                    View Order Details
                </Link>
            </div>
        </div>
    );
};

export default PaymentSuccessful;