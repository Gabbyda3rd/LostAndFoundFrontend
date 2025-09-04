// src/pages/ProfilePage.js
import React from 'react';
import { useAuth } from '../contexts/AuthContext';

const ProfilePage = () => {
  const { user } = useAuth();
  
  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Profile Settings</h1>
        <div className="bg-white shadow rounded-lg p-6">
          <div className="mb-4">
            <h2 className="text-lg font-medium text-gray-900">User Information</h2>
            <p className="text-gray-500 mt-1">Name: {user?.name}</p>
            <p className="text-gray-500">Email: {user?.email}</p>
            <p className="text-gray-500">Role: {user?.role}</p>
            {user?.student_id && <p className="text-gray-500">Student ID: {user.student_id}</p>}
            {user?.department && <p className="text-gray-500">Department: {user.department}</p>}
          </div>
          <p className="text-gray-500">
            This page will include profile editing, password change, notification settings,
            and account management options.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;