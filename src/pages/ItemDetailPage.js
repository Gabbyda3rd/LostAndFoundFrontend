// src/pages/ItemDetailPage.js
import React from 'react';
import { useParams } from 'react-router-dom';
import LoadingSpinner from '../components/ui/LoadingSpinner';

const ItemDetailPage = () => {
  const { type, id } = useParams();
  
  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white shadow rounded-lg p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            {type === 'lost' ? 'Lost' : 'Found'} Item Details
          </h1>
          <p className="text-gray-500">
            Item ID: {id} - This component will be implemented with full item details, 
            image gallery, claim functionality, and contact options.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ItemDetailPage;