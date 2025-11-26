import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import Header from '../Layout/Header';
import TransferRequestForm from './TransferRequestForm';
import RequestsList from './RequestsList';
import { Plus, List } from 'lucide-react';

interface TransferRequest {
  id: string;
  client_id: string;
  pickup_location: string;
  dropoff_location: string;
  pickup_date: string;
  pickup_time: string;
  passengers: number;
  luggage: number;
  vehicle_type: string;
  status: string;
  created_at: string;
}

const ClientDashboard: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'requests' | 'new'>('requests');
  const [refreshKey, setRefreshKey] = useState(0);

  const handleRequestSuccess = () => {
    setRefreshKey(prev => prev + 1);
    setActiveTab('requests');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Client Dashboard</h1>
          <p className="text-sm sm:text-base text-gray-600 mt-2">Manage your transfer requests and view offers from drivers</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6 sm:mb-8">
          <nav className="flex space-x-4 sm:space-x-8 px-4 sm:px-6 overflow-x-auto">
            <button
              onClick={() => setActiveTab('requests')}
              className={`py-3 sm:py-4 px-1 border-b-2 font-medium text-xs sm:text-sm whitespace-nowrap transition-colors duration-200 ${
                activeTab === 'requests'
                  ? 'border-green-500 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <div className="flex items-center space-x-1 sm:space-x-2">
                <List className="w-3 h-3 sm:w-4 sm:h-4" />
                <span>My Requests</span>
              </div>
            </button>

            <button
              onClick={() => setActiveTab('new')}
              className={`py-3 sm:py-4 px-1 border-b-2 font-medium text-xs sm:text-sm whitespace-nowrap transition-colors duration-200 ${
                activeTab === 'new'
                  ? 'border-green-500 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <div className="flex items-center space-x-1 sm:space-x-2">
                <Plus className="w-3 h-3 sm:w-4 sm:h-4" />
                <span>New Request</span>
              </div>
            </button>
          </nav>
        </div>

        <div>
          {activeTab === 'new' && (
            <TransferRequestForm onSuccess={handleRequestSuccess} />
          )}

          {activeTab === 'requests' && (
            <RequestsList key={refreshKey} />
          )}
        </div>
      </div>
    </div>
  );
};

export default ClientDashboard;
