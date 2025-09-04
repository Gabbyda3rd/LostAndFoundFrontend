// src/pages/MyItemsPage.js
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { lostItemsAPI, foundItemsAPI } from '../services/api';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import toast from 'react-hot-toast';
import {
  PlusIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  MagnifyingGlassIcon,
  PlusCircleIcon,
  MapPinIcon,
  CalendarDaysIcon,
  UserIcon,
} from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import classNames from 'classnames';

const MyItemsPage = () => {
  const [activeTab, setActiveTab] = useState('lost');
  const [statusFilter, setStatusFilter] = useState('all');
  const queryClient = useQueryClient();

  // Query for lost items
  const { data: lostItemsData, isLoading: lostItemsLoading } = useQuery({
    queryKey: ['lost-items', 'my-items', statusFilter !== 'all' ? { status: statusFilter } : {}],
    queryFn: () => lostItemsAPI.getMyItems(statusFilter !== 'all' ? { status: statusFilter } : {}),
    enabled: activeTab === 'lost',
  });

  // Query for found items
  const { data: foundItemsData, isLoading: foundItemsLoading } = useQuery({
    queryKey: ['found-items', 'my-items', statusFilter !== 'all' ? { status: statusFilter } : {}],
    queryFn: () => foundItemsAPI.getMyItems(statusFilter !== 'all' ? { status: statusFilter } : {}),
    enabled: activeTab === 'found',
  });

  // Delete mutations
  const deleteLostMutation = useMutation({
    mutationFn: (id) => lostItemsAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['lost-items']);
      toast.success('Lost item deleted successfully');
    },
    onError: () => {
      toast.error('Failed to delete item');
    },
  });

  const deleteFoundMutation = useMutation({
    mutationFn: (id) => foundItemsAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['found-items']);
      toast.success('Found item deleted successfully');
    },
    onError: () => {
      toast.error('Failed to delete item');
    },
  });

  const handleDelete = (id, type) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      if (type === 'lost') {
        deleteLostMutation.mutate(id);
      } else {
        deleteFoundMutation.mutate(id);
      }
    }
  };

  const lostItems = lostItemsData?.data?.data || [];
  const foundItems = foundItemsData?.data?.data || [];
  const lostStats = lostItemsData?.data?.meta?.statistics || {};
  const foundStats = foundItemsData?.data?.meta?.statistics || {};

  const tabs = [
    { 
      id: 'lost', 
      name: 'Lost Items', 
      count: lostStats.total || 0,
      icon: MagnifyingGlassIcon,
      color: 'text-red-600'
    },
    { 
      id: 'found', 
      name: 'Found Items', 
      count: foundStats.total || 0,
      icon: PlusCircleIcon,
      color: 'text-green-600'
    },
  ];

  const getStatusColor = (status, type) => {
    if (type === 'lost') {
      switch (status) {
        case 'active': return 'bg-red-100 text-red-800';
        case 'found': return 'bg-green-100 text-green-800';
        case 'closed': return 'bg-gray-100 text-gray-800';
        default: return 'bg-gray-100 text-gray-800';
      }
    } else {
      switch (status) {
        case 'available': return 'bg-green-100 text-green-800';
        case 'claimed': return 'bg-yellow-100 text-yellow-800';
        case 'returned': return 'bg-blue-100 text-blue-800';
        default: return 'bg-gray-100 text-gray-800';
      }
    }
  };

  const getStatusFilters = (type) => {
    if (type === 'lost') {
      return [
        { value: 'all', label: 'All Items' },
        { value: 'active', label: 'Active' },
        { value: 'found', label: 'Found' },
        { value: 'closed', label: 'Closed' },
      ];
    } else {
      return [
        { value: 'all', label: 'All Items' },
        { value: 'available', label: 'Available' },
        { value: 'claimed', label: 'Claimed' },
        { value: 'returned', label: 'Returned' },
      ];
    }
  };

  const renderItem = (item, type) => (
    <div key={item.id} className="bg-white border border-gray-200 rounded-lg hover:shadow-md transition-shadow">
      <div className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-3">
              <span
                className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                style={{
                  backgroundColor: item.category.color + '20',
                  color: item.category.color,
                }}
              >
                {item.category.name}
              </span>
              <span className={classNames(
                'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize',
                getStatusColor(item.status, type)
              )}>
                {item.status}
              </span>
              {item.is_featured && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                  Featured
                </span>
              )}
            </div>

            <h3 className="text-lg font-semibold text-gray-900 mb-2">{item.title}</h3>
            <p className="text-sm text-gray-600 line-clamp-2 mb-3">{item.description}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-gray-500 mb-4">
              <div className="flex items-center">
                <MapPinIcon className="w-4 h-4 mr-1" />
                {type === 'lost' ? item.location_lost : item.location_found}
              </div>
              <div className="flex items-center">
                <CalendarDaysIcon className="w-4 h-4 mr-1" />
                {type === 'lost' ? item.date_lost : item.date_found} ({item.days_ago} days ago)
              </div>
              <div className="flex items-center">
                <EyeIcon className="w-4 h-4 mr-1" />
                {item.views_count} views
              </div>
              {type === 'found' && item.claims_count > 0 && (
                <div className="flex items-center">
                  <UserIcon className="w-4 h-4 mr-1" />
                  {item.claims_count} claim{item.claims_count !== 1 ? 's' : ''}
                </div>
              )}
            </div>

            {item.first_image && (
              <div className="mb-4">
                <img
                  src={item.first_image}
                  alt={item.title}
                  className="w-full h-48 object-cover rounded-lg"
                />
              </div>
            )}

            {type === 'lost' && item.has_reward && (
              <div className="mb-4">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800">
                  💰 ${item.reward_amount} Reward
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-200">
          <Link
            to={`/items/${type}/${item.id}`}
            className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
          >
            <EyeIcon className="w-4 h-4 mr-1.5" />
            View
          </Link>
          <Link
            to={`/${type}-items/${item.id}/edit`}
            className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
          >
            <PencilIcon className="w-4 h-4 mr-1.5" />
            Edit
          </Link>
          <button
            onClick={() => handleDelete(item.id, type)}
            disabled={deleteLostMutation.isPending || deleteFoundMutation.isPending}
            className="inline-flex items-center px-3 py-1.5 border border-red-300 text-sm font-medium rounded-md text-red-700 bg-white hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <TrashIcon className="w-4 h-4 mr-1.5" />
            Delete
          </button>
          {type === 'found' && item.claims_count > 0 && (
            <Link
              to={`/claims?item_id=${item.id}`}
              className="inline-flex items-center px-3 py-1.5 border border-blue-300 text-sm font-medium rounded-md text-blue-700 bg-white hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <UserIcon className="w-4 h-4 mr-1.5" />
              View Claims ({item.claims_count})
            </Link>
          )}
        </div>
      </div>
    </div>
  );

  const currentItems = activeTab === 'lost' ? lostItems : foundItems;
  const isLoading = activeTab === 'lost' ? lostItemsLoading : foundItemsLoading;

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <div className="sm:flex sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Items</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage your lost and found item reports
          </p>
        </div>
        <div className="mt-4 sm:mt-0 flex space-x-3">
          <Link
            to="/lost-items/create"
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
          >
            <PlusIcon className="w-4 h-4 mr-2" />
            Report Lost Item
          </Link>
          <Link
            to="/found-items/create"
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
          >
            <PlusIcon className="w-4 h-4 mr-2" />
            Report Found Item
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setStatusFilter('all');
              }}
              className={classNames(
                'whitespace-nowrap flex items-center py-2 px-1 border-b-2 font-medium text-sm',
                activeTab === tab.id
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              )}
            >
              <tab.icon className={classNames('w-5 h-5 mr-2', tab.color)} />
              {tab.name}
              <span className="ml-2 bg-gray-100 text-gray-900 py-0.5 px-2.5 rounded-full text-xs">
                {tab.count}
              </span>
            </button>
          ))}
        </nav>
      </div>

      {/* Status Filter */}
      <div className="mb-6">
        <div className="flex flex-wrap gap-2">
          {getStatusFilters(activeTab).map((filter) => (
            <button
              key={filter.value}
              onClick={() => setStatusFilter(filter.value)}
              className={classNames(
                'px-3 py-1.5 rounded-md text-sm font-medium',
                statusFilter === filter.value
                  ? 'bg-primary-100 text-primary-700 border border-primary-200'
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
              )}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {/* Items Grid */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="large" />
        </div>
      ) : currentItems.length === 0 ? (
        <div className="text-center py-12">
          <div className="mx-auto h-24 w-24 text-gray-400 mb-4">
            {activeTab === 'lost' ? (
              <MagnifyingGlassIcon className="w-full h-full" />
            ) : (
              <PlusCircleIcon className="w-full h-full" />
            )}
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No {activeTab} items found
          </h3>
          <p className="text-gray-500 mb-6">
            {statusFilter === 'all' 
              ? `You haven't reported any ${activeTab} items yet.`
              : `You don't have any ${statusFilter} ${activeTab} items.`
            }
          </p>
          <div className="flex justify-center space-x-4">
            <Link
              to={`/${activeTab}-items/create`}
              className={classNames(
                'inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2',
                activeTab === 'lost' 
                  ? 'bg-red-600 hover:bg-red-700 focus:ring-red-500'
                  : 'bg-green-600 hover:bg-green-700 focus:ring-green-500'
              )}
            >
              <PlusIcon className="w-4 h-4 mr-2" />
              Report {activeTab === 'lost' ? 'Lost' : 'Found'} Item
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {currentItems.map((item) => renderItem(item, activeTab))}
        </div>
      )}
    </div>
  );
};

export default MyItemsPage;