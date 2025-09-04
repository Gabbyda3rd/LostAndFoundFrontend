// src/pages/ClaimsPage.js
import React, { useEffect, useState } from 'react';
import LoadingSpinner from '../components/ui/LoadingSpinner';

const ClaimsPage = () => {
  const [loading, setLoading] = useState(true);
  const [claims, setClaims] = useState([]);

  // Event handlers for buttons
  const handleViewClaim = (claimId) => {
    console.log(`Viewing claim ${claimId}`);
    // Add navigation: navigate(`/claims/${claimId}`);
    alert(`Viewing claim ${claimId}`); // Temporary feedback
  };

  const handleCancelClaim = (claimId) => {
    console.log(`Canceling claim ${claimId}`);
    // Update state to remove the claim
    setClaims(claims.filter(claim => claim.id !== claimId));
    alert(`Canceled claim ${claimId}`); // Temporary feedback
  };

  useEffect(() => {
    // Simulated fetch - replace with API call
    setTimeout(() => {
      setClaims([
        {
          id: 1,
          itemName: 'Black Backpack',
          status: 'Pending',
          date: '2025-08-28',
        },
        {
          id: 2,
          itemName: 'iPhone 13',
          status: 'Approved',
          date: '2025-08-25',
        },
      ]);
      setLoading(false);
    }, 1200);
  }, []);

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">My Claims</h1>

        <div className="bg-white shadow rounded-lg p-6">
          {claims.length === 0 ? (
            <p className="text-gray-500">You haven’t made any claims yet.</p>
          ) : (
            <ul className="divide-y divide-gray-200">
              {claims.map((claim) => (
                <li key={claim.id} className="py-4 flex justify-between">
                  <div>
                    <p className="text-lg font-semibold text-gray-800">
                      {claim.itemName}
                    </p>
                    <p className="text-sm text-gray-500">
                      Status: {claim.status} • Date: {claim.date}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleViewClaim(claim.id)}
                      className="px-3 py-1 text-sm bg-indigo-600 text-white rounded hover:bg-indigo-700"
                    >
                      View
                    </button>
                    {claim.status === 'Pending' && (
                      <button 
                        onClick={() => handleCancelClaim(claim.id)}
                        className="px-3 py-1 text-sm bg-red-600 text-white rounded hover:bg-red-700"
                      >
                        delete
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default ClaimsPage;