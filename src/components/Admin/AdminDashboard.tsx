import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import Header from '../Layout/Header';
import { Users, Car, FileText, CheckCircle, XCircle, Clock, AlertCircle, TrendingUp, Activity, Shield, ChevronDown, ChevronUp, MapPin, Calendar as CalendarIcon, User as UserIcon, Phone, Mail, Plane, MessageCircle } from 'lucide-react';

interface Profile {
  id: string;
  full_name: string;
  phone: string | null;
  role: string;
  is_approved: boolean;
  is_blocked: boolean;
  created_at: string;
}

interface TransferRequest {
  id: string;
  pickup_location: string;
  dropoff_location: string;
  pickup_date: string;
  pickup_time: string;
  passengers: number;
  vehicle_type: string;
  flight_number?: string;
  special_notes?: string;
  client_full_name: string;
  client_phone: string;
  client_email: string;
  status: string;
  created_at: string;
  profiles: {
    full_name: string;
  };
}

interface Stats {
  totalUsers: number;
  totalClients: number;
  activeDrivers: number;
  pendingDrivers: number;
  totalRequests: number;
  activeRequests: number;
  completedRequests: number;
  totalOffers: number;
}

const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'drivers' | 'requests'>('overview');
  const [pendingDrivers, setPendingDrivers] = useState<Profile[]>([]);
  const [allDrivers, setAllDrivers] = useState<Profile[]>([]);
  const [recentRequests, setRecentRequests] = useState<TransferRequest[]>([]);
  const [expandedRequestId, setExpandedRequestId] = useState<string | null>(null);
  const [stats, setStats] = useState<Stats>({
    totalUsers: 0,
    totalClients: 0,
    activeDrivers: 0,
    pendingDrivers: 0,
    totalRequests: 0,
    activeRequests: 0,
    completedRequests: 0,
    totalOffers: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    try {
      const { data: allProfiles, error: profilesError } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (profilesError) throw profilesError;

      const pending = (allProfiles || []).filter(p => p.role === 'driver' && !p.is_approved);
      const activeDriversList = (allProfiles || []).filter(p => p.role === 'driver' && p.is_approved);
      const clients = (allProfiles || []).filter(p => p.role === 'client');

      setPendingDrivers(pending);
      setAllDrivers(activeDriversList);

      const { data: requests, error: requestsError } = await supabase
        .from('transfer_requests')
        .select(`
          *,
          profiles:client_id (full_name)
        `)
        .order('created_at', { ascending: false })
        .limit(10);

      if (requestsError) throw requestsError;

      setRecentRequests(requests || []);

      const { data: allRequests } = await supabase
        .from('transfer_requests')
        .select('status');

      const { data: offers } = await supabase
        .from('offers')
        .select('id');

      setStats({
        totalUsers: allProfiles?.length || 0,
        totalClients: clients.length,
        activeDrivers: activeDriversList.length,
        pendingDrivers: pending.length,
        totalRequests: allRequests?.length || 0,
        activeRequests: allRequests?.filter(r => r.status === 'pending').length || 0,
        completedRequests: allRequests?.filter(r => r.status === 'completed').length || 0,
        totalOffers: offers?.length || 0,
      });
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const approveDriver = async (driverId: string, approved: boolean) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ is_approved: approved, updated_at: new Date().toISOString() })
        .eq('id', driverId);

      if (error) throw error;

      await fetchData();
    } catch (error) {
      console.error('Error updating driver approval:', error);
    }
  };

  const toggleBlockDriver = async (driverId: string, shouldBlock: boolean) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          is_blocked: shouldBlock,
          blocked_at: shouldBlock ? new Date().toISOString() : null,
          blocked_by: shouldBlock ? user?.id : null,
          updated_at: new Date().toISOString()
        })
        .eq('id', driverId);

      if (error) throw error;

      await fetchData();
    } catch (error) {
      console.error('Error blocking/unblocking driver:', error);
    }
  };

  if (user?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Shield className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
          <p className="text-gray-600">You must be an admin to access this page.</p>
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'active': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-gray-100 text-gray-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-sm sm:text-base text-gray-600 mt-2">Manage the transfer marketplace platform</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6 sm:mb-8">
          <nav className="flex space-x-4 sm:space-x-8 px-4 sm:px-6 overflow-x-auto">
            <button
              onClick={() => setActiveTab('overview')}
              className={`py-3 sm:py-4 px-1 border-b-2 font-medium text-xs sm:text-sm whitespace-nowrap transition-colors duration-200 ${
                activeTab === 'overview'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <div className="flex items-center space-x-1 sm:space-x-2">
                <Activity className="w-3 h-3 sm:w-4 sm:h-4" />
                <span>Overview</span>
              </div>
            </button>

            <button
              onClick={() => setActiveTab('drivers')}
              className={`py-3 sm:py-4 px-1 border-b-2 font-medium text-xs sm:text-sm whitespace-nowrap transition-colors duration-200 ${
                activeTab === 'drivers'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <div className="flex items-center space-x-1 sm:space-x-2">
                <Car className="w-3 h-3 sm:w-4 sm:h-4" />
                <span>Drivers</span>
                {stats.pendingDrivers > 0 && (
                  <span className="bg-yellow-500 text-white text-xs rounded-full px-1.5 sm:px-2 py-0.5">
                    {stats.pendingDrivers}
                  </span>
                )}
              </div>
            </button>

            <button
              onClick={() => setActiveTab('requests')}
              className={`py-3 sm:py-4 px-1 border-b-2 font-medium text-xs sm:text-sm whitespace-nowrap transition-colors duration-200 ${
                activeTab === 'requests'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <div className="flex items-center space-x-1 sm:space-x-2">
                <FileText className="w-3 h-3 sm:w-4 sm:h-4" />
                <span>Requests</span>
              </div>
            </button>
          </nav>
        </div>

        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
                <div className="flex items-center justify-between mb-4">
                  <Users className="w-8 h-8 text-blue-600" />
                  <span className="text-2xl font-bold text-blue-600">{stats.totalUsers}</span>
                </div>
                <h3 className="text-sm font-medium text-gray-600">Total Users</h3>
                <p className="text-xs text-gray-500 mt-1">{stats.totalClients} clients</p>
              </div>

              <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
                <div className="flex items-center justify-between mb-4">
                  <Car className="w-8 h-8 text-green-600" />
                  <span className="text-2xl font-bold text-green-600">{stats.activeDrivers}</span>
                </div>
                <h3 className="text-sm font-medium text-gray-600">Active Drivers</h3>
                <p className="text-xs text-gray-500 mt-1">{stats.pendingDrivers} pending</p>
              </div>

              <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
                <div className="flex items-center justify-between mb-4">
                  <FileText className="w-8 h-8 text-orange-600" />
                  <span className="text-2xl font-bold text-orange-600">{stats.totalRequests}</span>
                </div>
                <h3 className="text-sm font-medium text-gray-600">Total Requests</h3>
                <p className="text-xs text-gray-500 mt-1">{stats.activeRequests} active</p>
              </div>

              <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
                <div className="flex items-center justify-between mb-4">
                  <TrendingUp className="w-8 h-8 text-purple-600" />
                  <span className="text-2xl font-bold text-purple-600">{stats.totalOffers}</span>
                </div>
                <h3 className="text-sm font-medium text-gray-600">Total Offers</h3>
                <p className="text-xs text-gray-500 mt-1">Driver bids</p>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-md">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-xl font-bold text-gray-900">Recent Requests</h2>
              </div>
              <div className="p-6">
                {recentRequests.length > 0 ? (
                  <div className="space-y-3">
                    {recentRequests.map((request) => (
                      <div key={request.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <span className="font-medium text-gray-900">{request.profiles.full_name}</span>
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(request.status)}`}>
                              {request.status}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600">
                            {request.pickup_location} → {request.dropoff_location}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-gray-500">{request.pickup_date}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-gray-500 py-8">No requests yet</p>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'drivers' && (
          <div className="space-y-8">
            {pendingDrivers.length > 0 && (
              <div className="bg-white rounded-xl shadow-md">
                <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 px-6 py-4 rounded-t-xl">
                  <h2 className="text-xl font-bold text-white flex items-center">
                    <AlertCircle className="w-6 h-6 mr-2" />
                    Pending Approvals ({pendingDrivers.length})
                  </h2>
                </div>
                <div className="p-6">
                  <div className="space-y-4">
                    {pendingDrivers.map((driver) => (
                      <div key={driver.id} className="border border-yellow-200 bg-yellow-50 rounded-lg p-4 sm:p-6">
                        <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                          <div className="flex-1 w-full">
                            <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-3 mb-2">
                              <h4 className="text-base sm:text-lg font-semibold text-gray-900">{driver.full_name}</h4>
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 w-fit">
                                Pending Review
                              </span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4 text-sm text-gray-600 mt-3">
                              <div>
                                <strong>Phone:</strong> {driver.phone || 'Not provided'}
                              </div>
                              <div>
                                <strong>Applied:</strong> {new Date(driver.created_at).toLocaleDateString()}
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-row sm:flex-row space-x-3 w-full sm:w-auto sm:ml-6">
                            <button
                              onClick={() => approveDriver(driver.id, false)}
                              className="flex-1 sm:flex-none px-3 sm:px-4 py-2 border border-red-300 rounded-lg text-red-700 hover:bg-red-50 transition-colors duration-200 font-medium text-sm"
                            >
                              <XCircle className="w-4 h-4 inline mr-1" />
                              Reject
                            </button>
                            <button
                              onClick={() => approveDriver(driver.id, true)}
                              className="flex-1 sm:flex-none px-3 sm:px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200 font-medium text-sm"
                            >
                              <CheckCircle className="w-4 h-4 inline mr-1" />
                              Approve
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="bg-white rounded-xl shadow-md">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-xl font-bold text-gray-900">
                  Active Drivers ({allDrivers.length})
                </h2>
              </div>
              <div className="p-6">
                {allDrivers.length > 0 ? (
                  <div className="grid gap-4">
                    {allDrivers.map((driver) => (
                      <div key={driver.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-1">
                              <h4 className="font-semibold text-gray-900">{driver.full_name}</h4>
                              {driver.is_blocked ? (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                  <XCircle className="w-3 h-3 mr-1" />
                                  Blocked
                                </span>
                              ) : (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                  <CheckCircle className="w-3 h-3 mr-1" />
                                  Active
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-gray-600">{driver.phone || 'No phone'}</p>
                          </div>
                          <button
                            onClick={() => toggleBlockDriver(driver.id, !driver.is_blocked)}
                            className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                              driver.is_blocked
                                ? 'bg-green-100 text-green-700 hover:bg-green-200'
                                : 'bg-red-100 text-red-700 hover:bg-red-200'
                            }`}
                          >
                            {driver.is_blocked ? 'Unblock Driver' : 'Block Driver'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Car className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600">No active drivers yet</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'requests' && (
          <div className="bg-white rounded-xl shadow-md">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">All Transfer Requests</h2>
            </div>
            <div className="p-6">
              {recentRequests.length > 0 ? (
                <div className="space-y-4">
                  {recentRequests.map((request) => {
                    const isExpanded = expandedRequestId === request.id;

                    return (
                      <div key={request.id} className="border border-gray-200 rounded-lg overflow-hidden transition-all">
                        <div
                          className="p-6 hover:bg-gray-50 transition-colors cursor-pointer"
                          onClick={() => setExpandedRequestId(isExpanded ? null : request.id)}
                        >
                          <div className="flex justify-between items-start mb-3">
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-1">
                                <h4 className="font-semibold text-gray-900">{request.client_full_name}</h4>
                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(request.status)}`}>
                                  {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                                </span>
                              </div>
                              <p className="text-sm text-gray-600">
                                {request.pickup_location} → {request.dropoff_location}
                              </p>
                            </div>
                            <button className="text-gray-400 hover:text-gray-600 transition-colors">
                              {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                            </button>
                          </div>
                          <div className="flex items-center text-sm text-gray-500">
                            <Clock className="w-4 h-4 mr-1" />
                            <span>{request.pickup_date} • Created {new Date(request.created_at).toLocaleDateString()}</span>
                          </div>
                        </div>

                        {isExpanded && (
                          <div className="px-6 pb-6 bg-gray-50 border-t border-gray-200">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                              {/* Trip Details */}
                              <div className="space-y-4">
                                <h5 className="font-semibold text-gray-900 mb-3">Trip Details</h5>

                                <div className="flex items-start space-x-3">
                                  <MapPin className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                                  <div>
                                    <div className="text-sm text-gray-500">Pick-up Location</div>
                                    <div className="font-medium text-gray-900">{request.pickup_location}</div>
                                  </div>
                                </div>

                                <div className="flex items-start space-x-3">
                                  <MapPin className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                                  <div>
                                    <div className="text-sm text-gray-500">Drop-off Location</div>
                                    <div className="font-medium text-gray-900">{request.dropoff_location}</div>
                                  </div>
                                </div>

                                <div className="flex items-start space-x-3">
                                  <CalendarIcon className="w-5 h-5 text-gray-600 mt-0.5 flex-shrink-0" />
                                  <div>
                                    <div className="text-sm text-gray-500">Pick-up Date & Time</div>
                                    <div className="font-medium text-gray-900">{request.pickup_date} at {request.pickup_time}</div>
                                  </div>
                                </div>

                                <div className="flex items-start space-x-3">
                                  <Users className="w-5 h-5 text-gray-600 mt-0.5 flex-shrink-0" />
                                  <div>
                                    <div className="text-sm text-gray-500">Passengers</div>
                                    <div className="font-medium text-gray-900">{request.passengers} passenger{request.passengers !== 1 ? 's' : ''}</div>
                                  </div>
                                </div>

                                <div className="flex items-start space-x-3">
                                  <Car className="w-5 h-5 text-gray-600 mt-0.5 flex-shrink-0" />
                                  <div>
                                    <div className="text-sm text-gray-500">Vehicle Type</div>
                                    <div className="font-medium text-gray-900 capitalize">{request.vehicle_type}</div>
                                  </div>
                                </div>

                                {request.flight_number && (
                                  <div className="flex items-start space-x-3">
                                    <Plane className="w-5 h-5 text-gray-600 mt-0.5 flex-shrink-0" />
                                    <div>
                                      <div className="text-sm text-gray-500">Flight Number</div>
                                      <div className="font-medium text-gray-900">{request.flight_number}</div>
                                    </div>
                                  </div>
                                )}
                              </div>

                              {/* Client Details */}
                              <div className="space-y-4">
                                <h5 className="font-semibold text-gray-900 mb-3">Client Information</h5>

                                <div className="flex items-start space-x-3">
                                  <UserIcon className="w-5 h-5 text-gray-600 mt-0.5 flex-shrink-0" />
                                  <div>
                                    <div className="text-sm text-gray-500">Full Name</div>
                                    <div className="font-medium text-gray-900">{request.client_full_name}</div>
                                  </div>
                                </div>

                                <div className="flex items-start space-x-3">
                                  <Phone className="w-5 h-5 text-gray-600 mt-0.5 flex-shrink-0" />
                                  <div>
                                    <div className="text-sm text-gray-500">Phone Number</div>
                                    <div className="font-medium text-gray-900">{request.client_phone}</div>
                                  </div>
                                </div>

                                <div className="flex items-start space-x-3">
                                  <Mail className="w-5 h-5 text-gray-600 mt-0.5 flex-shrink-0" />
                                  <div>
                                    <div className="text-sm text-gray-500">Email Address</div>
                                    <div className="font-medium text-gray-900">{request.client_email}</div>
                                  </div>
                                </div>

                                {request.special_notes && (
                                  <div className="flex items-start space-x-3">
                                    <MessageCircle className="w-5 h-5 text-gray-600 mt-0.5 flex-shrink-0" />
                                    <div>
                                      <div className="text-sm text-gray-500">Special Notes</div>
                                      <div className="font-medium text-gray-900">{request.special_notes}</div>
                                    </div>
                                  </div>
                                )}

                                <div className="flex items-start space-x-3">
                                  <Clock className="w-5 h-5 text-gray-600 mt-0.5 flex-shrink-0" />
                                  <div>
                                    <div className="text-sm text-gray-500">Request Created</div>
                                    <div className="font-medium text-gray-900">{new Date(request.created_at).toLocaleString()}</div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12">
                  <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600">No requests yet</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
