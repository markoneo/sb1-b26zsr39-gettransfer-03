import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { MapPin, Calendar, Clock, Users, Car, Plane, MessageCircle, CheckCircle } from 'lucide-react';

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
  offers?: Array<{
    id: string;
    price: number;
    status: string;
  }>;
}

interface AvailableRequestsProps {
  isBlocked?: boolean;
}

const AvailableRequests: React.FC<AvailableRequestsProps> = ({ isBlocked = false }) => {
  const { user } = useAuth();
  const [requests, setRequests] = useState<TransferRequest[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<TransferRequest | null>(null);
  const [showOfferModal, setShowOfferModal] = useState(false);
  const [vehicles, setVehicles] = useState<Array<{ id: string; make: string; model: string; vehicle_type: string; image_url: string | null }>>([]);
  const [offerData, setOfferData] = useState({
    price: '',
    vehicleId: ''
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (user?.role === 'driver') {
      fetchRequests();
      fetchVehicles();

      const subscription = supabase
        .channel('driver-available-requests')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'offers',
            filter: `driver_id=eq.${user.id}`
          },
          (payload) => {
            console.log('Offer change detected in available requests:', payload);
            fetchRequests();
          }
        )
        .subscribe();

      return () => {
        subscription.unsubscribe();
      };
    }
  }, [user]);

  const fetchVehicles = async () => {
    try {
      const { data, error } = await supabase
        .from('vehicles')
        .select('id, make, model, vehicle_type, image_url')
        .eq('driver_id', user?.id)
        .order('is_primary', { ascending: false });

      if (error) throw error;
      setVehicles(data || []);

      // Auto-select primary vehicle or first vehicle
      if (data && data.length > 0 && !offerData.vehicleId) {
        setOfferData(prev => ({ ...prev, vehicleId: data[0].id }));
      }
    } catch (error) {
      console.error('Error fetching vehicles:', error);
    }
  };

  const fetchRequests = async () => {
    try {
      const { data, error } = await supabase
        .from('transfer_requests')
        .select(`
          *,
          offers!offers_request_id_fkey (
            id,
            price,
            status,
            driver_id
          )
        `)
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const requestsWithMyOffers = (data || []).map(request => ({
        ...request,
        offers: request.offers?.filter((offer: any) => offer.driver_id === user?.id) || []
      }));

      setRequests(requestsWithMyOffers);
    } catch (error) {
      console.error('Error fetching requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const cancelOffer = async (offerId: string) => {
    if (!confirm('Are you sure you want to cancel this offer?')) return;

    try {
      const { error } = await supabase
        .from('offers')
        .delete()
        .eq('id', offerId);

      if (error) throw error;

      setSuccessMessage('Offer cancelled successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
      await fetchRequests();
    } catch (error: any) {
      console.error('Error cancelling offer:', error);
      alert(error.message || 'Failed to cancel offer');
    }
  };

  const submitOffer = async () => {
    if (!selectedRequest || !offerData.price || !user) return;

    setSubmitting(true);
    try {
      if (!offerData.vehicleId) {
        alert('Please add a vehicle in Settings before submitting offers');
        return;
      }

      const { error } = await supabase
        .from('offers')
        .insert([{
          request_id: selectedRequest.id,
          driver_id: user.id,
          price: parseFloat(offerData.price),
          vehicle_id: offerData.vehicleId,
          status: 'pending'
        }]);

      if (error) throw error;

      setShowOfferModal(false);
      setOfferData({ price: '', vehicleId: vehicles.length > 0 ? vehicles[0].id : '' });
      setSuccessMessage('Offer submitted successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
      fetchRequests();
    } catch (error: any) {
      console.error('Error submitting offer:', error);
      alert(error.message || 'Failed to submit offer');
    } finally {
      setSubmitting(false);
    }
  };

  const vehicleTypeLabels: Record<string, string> = {
    standard: 'Standard (3 people, 4 luggage)',
    executive: 'Executive (3 people, 3 luggage)',
    van: 'Van (7 people, 8 luggage)',
    premium: 'Premium (2 people, 2 luggage)'
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600 mt-2">Loading available requests...</p>
        </div>
      </div>
    );
  }

  if (requests.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center">
          <Car className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Available Requests</h3>
          <p className="text-gray-600">
            No transfer requests are currently available for bidding. Check back later!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {successMessage && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center">
          <CheckCircle className="w-5 h-5 text-green-600 mr-2" />
          <p className="text-green-700">{successMessage}</p>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-xl">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-8 py-6 rounded-t-2xl">
          <h2 className="text-2xl font-bold text-white">Available Transfer Requests</h2>
          <p className="text-blue-100">Submit your best offers to win these transfers</p>
        </div>

        <div className="p-8">
          <div className="grid gap-6">
            {requests.map((request) => {
              const myOffer = request.offers && request.offers.length > 0 ? request.offers[0] : null;

              return (
                <div
                  key={request.id}
                  className={`border rounded-lg p-6 transition-colors duration-200 ${
                    myOffer
                      ? 'border-blue-300 bg-blue-50'
                      : 'border-gray-200 hover:border-blue-300'
                  }`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center space-x-2">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                      </span>
                      {myOffer && (
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Offer Submitted
                        </span>
                      )}
                      <span className="text-sm text-gray-500">
                        Posted {new Date(request.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    {myOffer ? (
                      <div className="text-right">
                        <div className="text-lg font-bold text-blue-700">
                          ${myOffer.price}
                        </div>
                        <div className="text-xs text-blue-600">Your offer</div>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          if (isBlocked) {
                            alert('Your account is blocked. You cannot submit new offers.');
                            return;
                          }
                          setSelectedRequest(request);
                          setShowOfferModal(true);
                        }}
                        disabled={isBlocked}
                        className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
                          isBlocked
                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            : 'bg-blue-600 text-white hover:bg-blue-700'
                        }`}
                      >
                        {isBlocked ? 'Account Blocked' : 'Submit Offer'}
                      </button>
                    )}
                  </div>

                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <MapPin className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="font-medium text-gray-900">Pick-up: {request.pickup_location}</div>
                      <div className="text-gray-600">Drop-off: {request.dropoff_location}</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div className="flex items-center space-x-2">
                      <Calendar className="w-4 h-4 text-gray-500" />
                      <span className="text-gray-700">{request.pickup_date}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Clock className="w-4 h-4 text-gray-500" />
                      <span className="text-gray-700">{request.pickup_time}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Users className="w-4 h-4 text-gray-500" />
                      <span className="text-gray-700">{request.passengers} passengers</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Car className="w-4 h-4 text-gray-500" />
                      <span className="text-gray-700">{vehicleTypeLabels[request.vehicle_type] || request.vehicle_type}</span>
                    </div>
                  </div>

                  {request.luggage > 0 && (
                    <div className="text-sm text-gray-600">
                      Luggage: {request.luggage} bags
                    </div>
                  )}

                  {myOffer && (
                    <div className="mt-4 p-4 bg-white border border-blue-200 rounded-lg">
                      <div className="flex items-center justify-between">
                        <span className={`text-sm font-medium ${
                          myOffer.status === 'pending' ? 'text-yellow-600' :
                          myOffer.status === 'accepted' ? 'text-green-600' :
                          'text-red-600'
                        }`}>
                          Status: {myOffer.status.charAt(0).toUpperCase() + myOffer.status.slice(1)}
                        </span>
                        {myOffer.status === 'pending' && (
                          <button
                            onClick={() => cancelOffer(myOffer.id)}
                            className="text-sm text-red-600 hover:text-red-700 font-medium hover:underline"
                          >
                            Cancel Offer
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
              );
            })}
          </div>
        </div>
      </div>

      {showOfferModal && selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full">
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 rounded-t-2xl">
              <h3 className="text-xl font-bold text-white">Submit Your Offer</h3>
            </div>

            <div className="p-6 space-y-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-sm text-gray-600 mb-1">Route</div>
                <div className="font-medium">{selectedRequest.pickup_location}</div>
                <div className="text-gray-600">→ {selectedRequest.dropoff_location}</div>
                <div className="text-sm text-gray-600 mt-2">
                  {selectedRequest.pickup_date} at {selectedRequest.pickup_time}
                </div>
                <div className="text-sm text-gray-600">
                  {selectedRequest.passengers} passengers, {selectedRequest.luggage} luggage
                </div>
              </div>

              {vehicles.length === 0 ? (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <p className="text-yellow-800 text-sm">
                    You need to add at least one vehicle in Settings before you can submit offers.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setShowOfferModal(false);
                      window.location.href = '#settings';
                    }}
                    className="mt-2 text-yellow-900 underline text-sm font-medium"
                  >
                    Go to Settings
                  </button>
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Select Vehicle *
                    </label>
                    <select
                      value={offerData.vehicleId}
                      onChange={(e) => setOfferData(prev => ({ ...prev, vehicleId: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    >
                      {vehicles.map(vehicle => (
                        <option key={vehicle.id} value={vehicle.id}>
                          {vehicle.make} {vehicle.model}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Your Price (USD) *
                    </label>
                    <input
                      type="number"
                      value={offerData.price}
                      onChange={(e) => setOfferData(prev => ({ ...prev, price: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="0.00"
                      step="0.01"
                      min="0"
                      required
                    />
                  </div>
                </>
              )}

              <div className="flex space-x-3 pt-4">
                <button
                  onClick={() => {
                    setShowOfferModal(false);
                    setOfferData({ price: '', vehicleId: vehicles.length > 0 ? vehicles[0].id : '' });
                  }}
                  className="flex-1 py-3 px-4 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors duration-200"
                >
                  Cancel
                </button>
                {vehicles.length > 0 && (
                  <button
                    onClick={submitOffer}
                    disabled={submitting || !offerData.price || !offerData.vehicleId}
                    className="flex-1 py-3 px-4 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                  >
                    {submitting ? 'Submitting...' : 'Submit Offer'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AvailableRequests;
