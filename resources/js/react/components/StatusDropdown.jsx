import React from 'react';

const StatusDropdown = ({ status, options, onChange, statusStyles }) => {
    const currentStyle = statusStyles[status] || 'bg-gray-100 text-gray-800';

    return (
        <select 
            value={status}
            onChange={onChange}
            className={`px-3 py-1 rounded-full text-sm font-semibold ${currentStyle}`}
        >
            {options.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
            ))}
        </select>
    );
};

export default StatusDropdown;