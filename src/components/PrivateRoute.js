import React from 'react';
import { Navigate } from 'react-router-dom';

const PrivateRoute = ({ children }) => {
  // Check if user is logged in (adjust to your auth logic)
  const token = localStorage.getItem('authToken'); // or use context/state

  if (!token) {
    // Redirect to login if not logged in
    return <Navigate to="/login" replace />;
  }

  // Otherwise render the protected component
  return children;
};

export default PrivateRoute;
