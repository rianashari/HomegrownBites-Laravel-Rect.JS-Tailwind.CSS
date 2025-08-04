import React from 'react';

const LoadingScreen = () => {
  return (
    <div className="fixed inset-0 bg-white bg-opacity-75 flex justify-center items-center z-50">
      <div className="flex items-center space-x-2">
        <div className="w-4 h-4 bg-green-500 rounded-full animate-bounce"></div>
        <div className="w-4 h-4 bg-green-500 rounded-full animate-bounce [animation-delay:-.5s]"></div>
        <div className="w-4 h-4 bg-green-500 rounded-full animate-bounce [animation-delay:-1s]"></div>
        <span className="text-lg font-medium text-gray-700">Loading...</span>
      </div>
    </div>
  );
};

export default LoadingScreen;