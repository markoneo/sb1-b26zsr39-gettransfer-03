import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { MapPin, Calendar, Clock, DollarSign, CheckCircle, XCircle, AlertCircle, Car, Phone, Mail } from 'lucide-react';

interface OfferWithRequest {
  id: string;
  request_id: string;
  driver_id: string;
  price: number;
  status: string;
  created_at: string;
  transfer_requests: {
    pickup_location: string;
    dropoff_location: string;
    pickup_date: string;
    pickup_time: string;
    passengers: number;
    luggage: number;
    vehicle_type: string;
    status: string;
    client_id: string;
    accepted_offer_id?: string | null;
    client_full_name?: string | null;
    client_phone?: string | null;
    client_email?: string | null;
  };
  client_profile?: {
    full_name: string;
    phone: string | null;
  };
}

const MyOffers: React.FC = () => {
  const { user } = useAuth();
  const [offers, setOffers] = useState<OfferWithRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role === 'driver') {
      fetchOffers();

      const subscription = supabase
        .channel('driver-offers')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'offers',
            filter: `driver_id=eq.${user.id}`
          },
          (payload) => {
            console.log('Offer change detected:', payload);
            fetchOffers();
          }
        )
        .subscribe();

      return () => {
        subscription.unsubscribe();
      };
    }
  }, [user]);

  const fetchOffers = async () => {
    try {
      console.log('Fetching offers for driver:', user?.id);

      const { data: offersData, error: offersError } = await supabase
        .from('offers')
        .select(`
          id,
          request_id,
          driver_id,
          price,
          status,
          created_at,
          transfer_requests!offers_request_id_fkey (
            pickup_location,
            dropoff_location,
            pickup_date,
            pickup_time,
            passengers,
            luggage,
            vehicle_type,
            status,
            client_id,
            accepted_offer_id,
            client_full_name,
            client_phone,
            client_email
          )
        `)
        .eq('driver_id', user?.id)
        .order('created_at', { ascending: false });

      console.log('Fetched offers data:', offersData);
      console.log('Offers error:', offersError);

      if (offersError) throw offersError;

      if (!offersData || offersData.length === 0) {
        setOffers([]);
        setLoading(false);
        return;
      }

      const acceptedOffers = offersData.filter(offer => offer.status === 'accepted');

      if (acceptedOffers.length > 0) {
        const clientIds = acceptedOffers.map(offer => offer.transfer_requests.client_id);
        const { data: clientProfiles, error: profilesError } = await supabase
          .from('profiles')
          .select('id, full_name, phone')
          .in('id', clientIds);

        if (!profilesError && clientProfiles) {
          const profilesMap = new Map(clientProfiles.map(p => [p.id, p]));

          const enrichedOffers = offersData.map(offer => ({
            ...offer,
            client_profile: offer.status === 'accepted'
              ? profilesMap.get(offer.transfer_requests.client_id)
              : undefined
          }));

          setOffers(enrichedOffers);
        } else {
          setOffers(offersData);
        }
      } else {
        setOffers(offersData);
      }
    } catch (error) {
      console.error('Error fetching offers:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteOffer = async (offerId: string) => {
    if (!confirm('Are you sure you want to cancel this offer?')) return;

    try {
      const { error } = await supabase
        .from('offers')
        .delete()
        .eq('id', offerId);

      if (error) throw error;
      setOffers(offers.filter(offer => offer.id !== offerId));
    } catch (error: any) {
      console.error('Error cancelling offer:', error);
      alert(error.message || 'Failed to cancel offer');
    }
  };

  const getStatusIcon = (status: string, requestStatus?: string) => {
    if (status === 'accepted') {
      return <CheckCircle className="w-5 h-5 text-green-600" />;
    } else if (status === 'rejected') {
      return <XCircle className="w-5 h-5 text-red-600" />;
    } else {
      return <AlertCircle className="w-5 h-5 text-yellow-600" />;
    }
  };

  const getStatusText = (status: string, requestStatus?: string) => {
    if (status === 'accepted') {
      return { text: 'Accepted! 🎉', color: 'text-green-600' };
    } else if (status === 'rejected') {
      return { text: 'Rejected', color: 'text-red-600' };
    } else {
      return { text: 'Pending', color: 'text-yellow-600' };
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600 mt-2">Loading your offers...</p>
        </div>
      </div>
    );
  }

  if (offers.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center">
          <DollarSign className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Offers Yet</h3>
          <p className="text-gray-600">
            You haven't submitted any offers yet. Check available requests to start bidding!
          </p>
        </div>
      </div>
    );
  }

  const acceptedOffers = offers.filter(offer => offer.status === 'accepted');
  const pendingOffers = offers.filter(offer => offer.status === 'pending');
  const rejectedOffers = offers.filter(offer => offer.status === 'rejected');

  console.log('Rendering MyOffers - Total offers:', offers.length);
  console.log('Accepted offers:', acceptedOffers.length);
  console.log('Pending offers:', pendingOffers.length);
  console.log('Rejected offers:', rejectedOffers.length);

  return (
    <div className="space-y-6">
      {/* Accepted Offers */}
      {acceptedOffers.length > 0 && (
        <div className="bg-white rounded-2xl shadow-xl">
          <div className="bg-gradient-to-r from-green-600 to-green-700 px-8 py-6 rounded-t-2xl">
            <h2 className="text-2xl font-bold text-white">Accepted Offers</h2>
            <p className="text-green-100">Congratulations! Your offer was accepted.</p>
          </div>

          <div className="p-8 space-y-4">
            {acceptedOffers.map((offer) => (
              <div key={offer.id} className="border border-green-200 bg-green-50 rounded-lg p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(offer.status)}
                    <span className="font-semibold text-green-700">Offer Accepted!</span>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-bold text-green-700">
                      ${offer.price}
                    </div>
                    <div className="text-sm text-green-600">Your winning bid</div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <MapPin className="w-5 h-5 text-green-600 mt-0.5" />
                    <div>
                      <div className="font-medium text-gray-900">From: {offer.transfer_requests.pickup_location}</div>
                      <div className="text-gray-700">To: {offer.transfer_requests.dropoff_location}</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center space-x-2">
                      <Calendar className="w-4 h-4 text-green-600" />
                      <span>{offer.transfer_requests.pickup_date}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Clock className="w-4 h-4 text-green-600" />
                      <span>{offer.transfer_requests.pickup_time}</span>
                    </div>
                  </div>


                  {offer.transfer_requests.accepted_offer_id === offer.id && (offer.transfer_requests.client_full_name || offer.transfer_requests.client_phone || offer.transfer_requests.client_email) && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <h5 className="font-semibold text-blue-900 mb-2 flex items-center">
                        <Phone className="w-4 h-4 mr-2" />
                        Client Contact Information
                      </h5>
                      <div className="space-y-2 text-sm">
                        {offer.transfer_requests.client_full_name && (
                          <p className="text-blue-800">
                            <strong>Name:</strong> {offer.transfer_requests.client_full_name}
                          </p>
                        )}
                        {offer.transfer_requests.client_phone && (
                          <div className="flex items-center text-blue-800">
                            <Phone className="w-3 h-3 mr-2" />
                            <a href={`tel:${offer.transfer_requests.client_phone}`} className="hover:underline">
                              {offer.transfer_requests.client_phone}
                            </a>
                          </div>
                        )}
                        {offer.transfer_requests.client_email && (
                          <div className="flex items-center text-blue-800">
                            <Mail className="w-3 h-3 mr-2" />
                            <a href={`mailto:${offer.transfer_requests.client_email}`} className="hover:underline">
                              {offer.transfer_requests.client_email}
                            </a>
                          </div>
                        )}
                      </div>
                      <p className="text-xs text-blue-700 mt-2">
                        Contact your client to confirm pickup details
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Pending Offers */}
      {pendingOffers.length > 0 && (
        <div className="bg-white rounded-2xl shadow-xl">
          <div className="bg-gradient-to-r from-yellow-600 to-yellow-700 px-8 py-6 rounded-t-2xl">
            <h2 className="text-2xl font-bold text-white">Pending Offers</h2>
            <p className="text-yellow-100">Waiting for client decision...</p>
          </div>

          <div className="p-8 space-y-4">
            {pendingOffers.map((offer) => (
              <div key={offer.id} className="border border-gray-200 rounded-lg p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(offer.status)}
                    <span className={`font-semibold ${getStatusText(offer.status).color}`}>
                      {getStatusText(offer.status).text}
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-bold text-gray-900">
                      ${offer.price}
                    </div>
                    <div className="text-sm text-gray-600">Your offer</div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <MapPin className="w-5 h-5 text-blue-600 mt-0.5" />
                    <div>
                      <div className="font-medium text-gray-900">From: {offer.transfer_requests.pickup_location}</div>
                      <div className="text-gray-700">To: {offer.transfer_requests.dropoff_location}</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                    <div className="flex items-center space-x-2">
                      <Calendar className="w-4 h-4" />
                      <span>{offer.transfer_requests.pickup_date}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Clock className="w-4 h-4" />
                      <span>{offer.transfer_requests.pickup_time}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => deleteOffer(offer.id)}
                    className="w-full flex items-center justify-center space-x-2 bg-red-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-red-700 transition-colors duration-200"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Cancel Offer</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Rejected Offers */}
      {rejectedOffers.length > 0 && (
        <div className="bg-white rounded-2xl shadow-xl">
          <div className="bg-gradient-to-r from-gray-600 to-gray-700 px-8 py-6 rounded-t-2xl">
            <h2 className="text-2xl font-bold text-white">Rejected Offers</h2>
            <p className="text-gray-100">These offers were not selected</p>
          </div>

          <div className="p-8 space-y-4">
            {rejectedOffers.map((offer) => (
              <div key={offer.id} className="border border-gray-200 bg-gray-50 rounded-lg p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(offer.status)}
                    <span className={`font-medium ${getStatusText(offer.status).color}`}>
                      {getStatusText(offer.status).text}
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-gray-600">
                      ${offer.price}
                    </div>
                    <div className="text-sm text-gray-500">Your offer</div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <MapPin className="w-5 h-5 text-gray-500 mt-0.5" />
                    <div>
                      <div className="font-medium text-gray-700">From: {offer.transfer_requests.pickup_location}</div>
                      <div className="text-gray-600">To: {offer.transfer_requests.dropoff_location}</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm text-gray-500">
                    <div className="flex items-center space-x-2">
                      <Calendar className="w-4 h-4" />
                      <span>{offer.transfer_requests.pickup_date}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Clock className="w-4 h-4" />
                      <span>{offer.transfer_requests.pickup_time}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MyOffers;