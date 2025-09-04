// src/pages/DashboardPage.js
import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../contexts/AuthContext';
import { dashboardAPI } from '../services/api';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import {
  MagnifyingGlassIcon,
  PlusCircleIcon,
  ClipboardDocumentListIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ClockIcon,
  EyeIcon,
} from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import classNames from 'classnames';

const DashboardPage = () => {
  const { user, hasRole } = useAuth();

  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => dashboardAPI.getStats(),
  });

  const stats = dashboardData?.data?.statistics || {};
  const recentActivity = dashboardData?.data?.recent_activity || [];
  const quickActions = [
    {
      name: 'Report Lost Item',
      description: 'Lost something? Report it here',
      href: '/lost-items/create',
      icon: MagnifyingGlassIcon,
      color: 'bg-red-500',
    },
    {
      name: 'Report Found Item',
      description: 'Found something? Help someone out',
      href: '/found-items/create',
      icon: PlusCircleIcon,
      color: 'bg-green-500',
    },
    {
      name: 'Browse Items',
      description: 'Search for lost and found items',
      href: '/lost-items',
      icon: EyeIcon,
      color: 'bg-blue-500',
    },
    {
      name: 'My Claims',
      description: 'Track your item claims',
      href: '/claims',
      icon: ClipboardDocumentListIcon,
      color: 'bg-purple-500',
    },
  ];

  const userStats = [
    {
      name: 'My Lost Items',
      value: stats.lost_items_count || 0,
      href: '/my-items?tab=lost',
      color: 'text-red-600',
      bgColor: 'bg-red-50',
    },
    {
      name: 'My Found Items',
      value: stats.found_items_count || 0,
      href: '/my-items?tab=found',
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      name: 'Active Claims',
      value: stats.pending_claims || 0,
      href: '/claims',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      name: 'Items Returned',
      value: stats.items_returned || 0,
      href: '/my-items?status=returned',
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
  ];

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      {/* Welcome Header */}
      <div className="md:flex md:items-center md:justify-between mb-8">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-bold leading-7 text-gray-900 sm:truncate sm:text-3xl sm:tracking-tight">
            Welcome back, {user?.name}!
          </h1>
          <div className="mt-1 flex flex-col sm:mt-0 sm:flex-row sm:flex-wrap sm:space-x-6">
            <div className="mt-2 flex items-center text-sm text-gray-500">
              <span className="capitalize">{user?.role}</span>
              {user?.student_id && (
                <span className="ml-2">• ID: {user.student_id}</span>
              )}
              {user?.department && (
                <span className="ml-2">• {user.department}</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {quickActions.map((action) => (
            <Link
              key={action.name}
              to={action.href}
              className="relative group bg-white p-6 focus-within:ring-2 focus-within:ring-inset focus-within:ring-primary-500 rounded-lg shadow hover:shadow-md transition-shadow"
            >
              <div>
                <span
                  className={classNames(
                    action.color,
                    'rounded-lg inline-flex p-3 text-white'
                  )}
                >
                  <action.icon className="h-6 w-6" aria-hidden="true" />
                </span>
              </div>
              <div className="mt-4">
                <h3 className="text-lg font-medium text-gray-900">
                  <span className="absolute inset-0" aria-hidden="true" />
                  {action.name}
                </h3>
                <p className="mt-2 text-sm text-gray-500">{action.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Statistics */}
      <div className="mb-8">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Your Statistics</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {userStats.map((stat) => (
            <div key={stat.name} className={classNames('overflow-hidden rounded-lg', stat.bgColor, 'px-4 py-5 shadow sm:p-6')}>
              <div className="flex items-center">
                <div className="flex-1">
                  <dt className="text-sm font-medium text-gray-500 truncate">{stat.name}</dt>
                  <dd className={classNames('text-2xl font-semibold', stat.color)}>
                    {stat.value}
                  </dd>
                </div>
              </div>
              {stat.href && (
                <div className="mt-3">
                  <Link
                    to={stat.href}
                    className="text-sm font-medium text-gray-700 hover:text-gray-900"
                  >
                    View details →
                  </Link>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      {recentActivity.length > 0 && (
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-medium text-gray-900">Recent Activity</h2>
            <Link to="/my-items" className="text-sm font-medium text-primary-600 hover:text-primary-500">
              View all →
            </Link>
          </div>
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200">
              {recentActivity.slice(0, 5).map((activity, index) => (
                <li key={index}>
                  <div className="px-4 py-4 sm:px-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          {activity.type === 'lost' ? (
                            <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                              <MagnifyingGlassIcon className="w-4 h-4 text-red-600" />
                            </div>
                          ) : activity.type === 'found' ? (
                            <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                              <PlusCircleIcon className="w-4 h-4 text-green-600" />
                            </div>
                          ) : (
                            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                              <ClipboardDocumentListIcon className="w-4 h-4 text-blue-600" />
                            </div>
                          )}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {activity.title}
                          </div>
                          <div className="text-sm text-gray-500">
                            {activity.description}
                          </div>
                        </div>
                      </div>
                      <div className="text-sm text-gray-500">
                        {format(new Date(activity.created_at), 'MMM d, h:mm a')}
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Admin Quick Access */}
      {hasRole('admin') || hasRole('staff') && (
        <div className="mb-8">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Admin Tools</h2>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-medium text-gray-900">Administrative Dashboard</h3>
                <p className="text-sm text-gray-500">Manage users, moderate content, and view system statistics</p>
              </div>
              <Link
                to="/admin"
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
              >
                Access Admin Panel
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Help Section */}
      <div className="bg-gray-50 rounded-lg p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Need Help?</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <h3 className="text-sm font-medium text-gray-900">How to Report</h3>
            <p className="text-sm text-gray-500 mt-1">
              Learn how to effectively report lost or found items with photos and detailed descriptions.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-gray-900">Claiming Items</h3>
            <p className="text-sm text-gray-500 mt-1">
              Understand the process of claiming found items and providing proof of ownership.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-gray-900">Safety Tips</h3>
            <p className="text-sm text-gray-500 mt-1">
              Important safety guidelines for meeting to exchange items and protecting your privacy.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;