import React, { useState, useEffect } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import axios from 'axios';
import AddressList from './components/AddressList';
import AddressModal from './components/AddressModal';

import LoadingSpinner from '../../components/LoadingSpinner';

const Addresses = () => {
    const [addresses, setAddresses] = useState([]);
    const [loading, setLoading] = useState(true);
        const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingAddress, setEditingAddress] = useState(null);

    const fetchAddresses = async () => {
        try {
            const response = await axios.get('/api/addresses');
            setAddresses(response.data);
        } catch (error) {
            console.error('Error fetching addresses:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAddresses();
    }, []);

    const handleAddressAction = async (action, address) => {
        try {
            switch (action) {
                                case 'create':
                    await axios.post('/api/addresses', address);
                    toast.success('Address added successfully!');
                    break;
                                case 'update':
                    await axios.put(`/api/addresses/${address.id}`, address);
                    toast.success('Address updated successfully!');
                    break;
                                case 'delete':
                    await axios.delete(`/api/addresses/${address.id}`);
                    toast.success('Address deleted successfully!');
                    break;
                default:
                    break;
            }
            fetchAddresses();
            setIsModalOpen(false);
            setEditingAddress(null);
        } catch (error) {
                        console.error(`Error ${action} address:`, error);
            toast.error(`Error ${action} address.`);
        }
    };



    const openModalForEdit = (address) => {
        setEditingAddress(address);
        setIsModalOpen(true);
    };

    const openModalForCreate = () => {
        setEditingAddress({});
        setIsModalOpen(true);
    };

    if (loading) {
        return <div className="flex justify-center items-center h-64"><LoadingSpinner /></div>;
    }

        return (
        <div className="container mx-auto p-4">
            <Toaster position="top-center" reverseOrder={false} />
            <AddressList 
                addresses={addresses}
                setEditingAddress={openModalForEdit}
                handleAddressAction={handleAddressAction}
                openModalForCreate={openModalForCreate}
            />
            <AddressModal 
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                address={editingAddress}
                onSave={(address) => handleAddressAction(address.id ? 'update' : 'create', address)}
            />
        </div>
    );
};

export default Addresses;