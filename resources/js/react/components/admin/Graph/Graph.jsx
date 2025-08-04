import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import './Graph.css';

const Graph = () => {
    const [totalRevenue, setTotalRevenue] = useState(0);
    const [totalOrders, setTotalOrders] = useState(0);
    const [showRevenue, setShowRevenue] = useState(true);

    useEffect(() => {
        axios.get('/api/admin/graph/total-revenue')
            .then(response => setTotalRevenue(response.data.total_revenue))
            .catch(error => console.error('Error fetching total revenue:', error));

        axios.get('/api/admin/graph/total-orders')
            .then(response => setTotalOrders(response.data.total_orders))
            .catch(error => console.error('Error fetching total orders:', error));
    }, []);

    const data = [
        {
            name: 'Metrics',
            'Total Revenue': totalRevenue,
            'Total Orders': totalOrders,
        },
    ];

    return (
        <div className="p-4 bg-white rounded-lg shadow-md">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">{showRevenue ? 'Total Revenue' : 'Total Orders'}</h2>
                <div className="flex items-center">
                    <span className="mr-2">Orders</span>
                    <label htmlFor="toggle" className="flex items-center cursor-pointer">
                        <div className="relative">
                            <input type="checkbox" id="toggle" className="sr-only" checked={showRevenue} onChange={() => setShowRevenue(!showRevenue)} />
                            <div className="block bg-gray-600 w-14 h-8 rounded-full"></div>
                            <div className="dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition"></div>
                        </div>
                    </label>
                    <span className="ml-2">Revenue</span>
                </div>
            </div>
            <ResponsiveContainer width="100%" height={300}>
                <BarChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    {showRevenue ? (
                        <Bar dataKey="Total Revenue" fill="#8884d8" />
                    ) : (
                        <Bar dataKey="Total Orders" fill="#82ca9d" />
                    )}
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};

export default Graph;