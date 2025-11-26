import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import Header from '../Layout/Header';
import DriverProfile from './DriverProfile';
import AvailableRequests from './AvailableRequests';
import MyOffers from './MyOffers';
import VehicleSettings from './VehicleSettings';
import { User, Car, DollarSign, Trophy, Settings, AlertCircle } from 'lucide-react';

const DriverDashboard: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'requests' | 'offers' | 'settings'>('requests');
  const [stats, setStats] = useState({
    activeOffers: 0,
    wonAuctions: 0,
    totalEarnings: 0
  });

  const isBlocked = (user as any)?.isBlocked;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onSettingsClick={() => setActiveTab('settings')} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        {/* Blocked Status Banner */}
        {isBlocked && (
          <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-lg">
            <div className="flex items-start">
              <AlertCircle className="w-5 h-5 text-red-600 mr-3 mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="text-red-800 font-semibold mb-1">Account Blocked</h3>
                <p className="text-red-700 text-sm">
                  Your account has been blocked by an administrator. You can view transfer requests but cannot submit new offers.
                  Please contact support for more information.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Driver Dashboard</h1>
          <p className="text-sm sm:text-base text-gray-600 mt-2">Find transfer requests and submit competitive offers</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
          <div className="bg-white rounded-lg shadow p-4 sm:p-6">
            <div className="flex items-center">
              <DollarSign className="w-6 h-6 sm:w-8 sm:h-8 text-green-600" />
              <div className="ml-3 sm:ml-4">
                <h3 className="text-sm sm:text-lg font-semibold text-gray-900">Active Offers</h3>
                <p className="text-xl sm:text-2xl font-bold text-green-600">{stats.activeOffers}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-4 sm:p-6">
            <div className="flex items-center">
              <Trophy className="w-6 h-6 sm:w-8 sm:h-8 text-blue-600" />
              <div className="ml-3 sm:ml-4">
                <h3 className="text-sm sm:text-lg font-semibold text-gray-900">Won Auctions</h3>
                <p className="text-xl sm:text-2xl font-bold text-blue-600">{stats.wonAuctions}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-4 sm:p-6">
            <div className="flex items-center">
              <Car className="w-6 h-6 sm:w-8 sm:h-8 text-purple-600" />
              <div className="ml-3 sm:ml-4">
                <h3 className="text-sm sm:text-lg font-semibold text-gray-900">Total Earnings</h3>
                <p className="text-xl sm:text-2xl font-bold text-purple-600">€{stats.totalEarnings}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6 sm:mb-8">
          <nav className="flex space-x-4 sm:space-x-8 px-4 sm:px-6 overflow-x-auto">
            <button
              onClick={() => setActiveTab('requests')}
              className={`py-3 sm:py-4 px-1 border-b-2 font-medium text-xs sm:text-sm whitespace-nowrap transition-colors duration-200 ${
                activeTab === 'requests'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <div className="flex items-center space-x-1 sm:space-x-2">
                <Car className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">Available Requests</span>
                <span className="sm:hidden">Requests</span>
              </div>
            </button>
            
            <button
              onClick={() => setActiveTab('offers')}
              className={`py-3 sm:py-4 px-1 border-b-2 font-medium text-xs sm:text-sm whitespace-nowrap transition-colors duration-200 ${
                activeTab === 'offers'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <div className="flex items-center space-x-1 sm:space-x-2">
                <DollarSign className="w-3 h-3 sm:w-4 sm:h-4" />
                <span>My Offers</span>
              </div>
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className={`py-3 sm:py-4 px-1 border-b-2 font-medium text-xs sm:text-sm whitespace-nowrap transition-colors duration-200 ${
                activeTab === 'settings'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <div className="flex items-center space-x-1 sm:space-x-2">
                <Settings className="w-3 h-3 sm:w-4 sm:h-4" />
                <span>Settings</span>
              </div>
            </button>

          </nav>
        </div>

        {/* Content */}
        <div>
          {activeTab === 'requests' && <AvailableRequests isBlocked={isBlocked} />}
          {activeTab === 'offers' && <MyOffers key={activeTab} />}
          {activeTab === 'settings' && <VehicleSettings />}
        </div>
      </div>
    </div>
  );
};

export default DriverDashboard;