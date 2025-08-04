import React, { useState } from 'react';

const PersonalData = ({ user, editingUser, setEditingUser, setUser, handleUpdateUser }) => {
    const [error, setError] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name === 'phone') {
            if (/^[0-9]*$/.test(value)) {
                setUser({ ...user, phone: value });
                setError('');
            } else {
                setError('Nomor telepon harus berupa angka.');
            }
        } else {
            setUser({ ...user, [name]: value });
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (error) {
            return;
        }
        handleUpdateUser(e);
    };

    return (
        <div className="md:col-span-1 bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Personal Data</h2>
            {user ? (
                <div>
                    {editingUser ? (
                        <form onSubmit={handleSubmit}>
                            <input type="text" name="name" value={user.name} onChange={handleChange} className="w-full p-2 border rounded mb-2" />
                            <input type="email" name="email" readOnly value={user.email} onChange={handleChange} className="w-full p-2 border rounded mb-2 bg-gray-100" />
                            <input type="tel" name="phone" placeholder="Phone Number" value={user.phone || ''} onChange={handleChange} className="w-full p-2 border rounded mb-2" />
                            {error && <p className="text-red-500 text-sm">{error}</p>}
                            <button type="submit" disabled={!!error} className="mt-4 w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:bg-gray-400">Save</button>
                            <button type="button" onClick={() => setEditingUser(false)} className="mt-2 w-full bg-gray-600 text-white py-2 px-4 rounded-md hover:bg-gray-700">Cancel</button>
                        </form>
                    ) : (
                        <>
                            <p className="text-gray-600"><strong>Name:</strong> {user.name}</p>
                            <p className="text-gray-600"><strong>Email:</strong> {user.email}</p>
                            <p className="text-gray-600"><strong>Phone:</strong> {user.phone || 'N/A'}</p>
                            <button onClick={() => setEditingUser(true)} className="mt-4 w-full bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700">Edit Profile</button>
                        </>
                    )}
                </div>
            ) : (
                <p>Loading...</p>
            )}
        </div>
    );
};

export default PersonalData;