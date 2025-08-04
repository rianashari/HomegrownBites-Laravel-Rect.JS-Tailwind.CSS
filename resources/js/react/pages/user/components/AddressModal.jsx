import React from 'react';
import AddressForm from './AddressForm';

const AddressModal = ({ isOpen, onClose, address, onSave }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
                <AddressForm 
                    address={address}
                    onSave={(data) => {
                        onSave(data);
                        onClose();
                    }}
                    onCancel={onClose}
                />
            </div>
        </div>
    );
};

export default AddressModal;