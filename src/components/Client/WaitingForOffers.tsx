import React, { useState, useEffect } from 'react';
import { MapPin, Clock, Car, Users, Calendar, ArrowDown, Info, RotateCcw, XCircle, Loader } from 'lucide-react';

interface TransferRequest {
  id: string;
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

interface WaitingForOffersProps {
  request: TransferRequest;
  onCancel?: () => void;
  onRepeat?: () => void;
}

const WaitingForOffers: React.FC<WaitingForOffersProps> = ({ request, onCancel, onRepeat }) => {
  const [showDetails, setShowDetails] = useState(false);
  const [driverCount] = useState(Math.floor(Math.random() * 200) + 400);

  const vehicleTypeLabels: Record<string, string> = {
    standard: 'Standard',
    executive: 'Executive',
    van: 'Van',
    premium: 'Premium'
  };

  const formatDateTime = (date: string, time: string) => {
    const dateObj = new Date(date);
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    return `${days[dateObj.getDay()]}, ${dateObj.getDate()} ${months[dateObj.getMonth()]}, ${time}`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          {/* Header Section */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-1">
                  {formatDateTime(request.pickup_date, request.pickup_time)}
                </h2>
                <p className="text-gray-500 text-sm">
                  Ride request #{request.id.substring(0, 8)}
                </p>
              </div>

              <div className="flex space-x-3">
                {onRepeat && (
                  <button
                    onClick={onRepeat}
                    className="flex items-center space-x-2 px-4 py-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors duration-200"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span className="font-medium">Repeat</span>
                  </button>
                )}
                {onCancel && (
                  <button
                    onClick={onCancel}
                    className="flex items-center space-x-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
                  >
                    <XCircle className="w-4 h-4" />
                    <span className="font-medium">Cancel</span>
                  </button>
                )}
                <button
                  onClick={() => setShowDetails(!showDetails)}
                  className="flex items-center space-x-2 px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors duration-200"
                >
                  <Info className="w-4 h-4" />
                  <span className="font-medium">Details</span>
                  <span className={`transform transition-transform ${showDetails ? 'rotate-180' : ''}`}>▼</span>
                </button>
              </div>
            </div>

            {/* Route Information */}
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="bg-orange-500 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0">
                  A
                </div>
                <div className="flex-1">
                  <p className="text-gray-900 font-medium">{request.pickup_location}</p>
                </div>
              </div>

              <div className="flex items-center space-x-3 ml-4">
                <ArrowDown className="w-5 h-5 text-orange-500" />
                <div className="flex items-center space-x-4 text-sm text-gray-600">
                  <div className="flex items-center space-x-1">
                    <Car className="w-4 h-4" />
                    <span>~120km</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Clock className="w-4 h-4" />
                    <span>~1h 30min</span>
                  </div>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="bg-orange-500 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0">
                  B
                </div>
                <div className="flex-1">
                  <p className="text-gray-900 font-medium">{request.dropoff_location}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Details Section */}
          {showDetails && (
            <div className="p-6 bg-gray-50 border-b border-gray-200">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3 text-gray-700">
                      <Calendar className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-xs text-gray-500">Ride date</p>
                        <p className="font-medium">{formatDateTime(request.pickup_date, request.pickup_time)}</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3 text-gray-700">
                      <Car className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-xs text-gray-500">Transport type</p>
                        <p className="font-medium">{vehicleTypeLabels[request.vehicle_type]}</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3 text-gray-700">
                      <Users className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-xs text-gray-500">Passengers</p>
                        <p className="font-medium">{request.passengers}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-200 rounded-lg h-64 flex items-center justify-center text-gray-500">
                  <div className="text-center">
                    <MapPin className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                    <p className="text-sm">Map view</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Waiting State */}
          <div className="p-12 text-center">
            <div className="mb-8">
              <div className="inline-block relative">
                <Loader className="w-16 h-16 text-orange-500 animate-spin" />
              </div>
            </div>

            <h3 className="text-2xl font-bold text-gray-900 mb-2">
              Connecting to {driverCount} nearby carriers
            </h3>

            <div className="mt-12 flex items-center justify-center space-x-16">
              <div className="text-center">
                <div className="bg-orange-100 rounded-full p-6 w-20 h-20 mx-auto mb-4 flex items-center justify-center">
                  <Clock className="w-10 h-10 text-orange-600" />
                </div>
                <p className="text-gray-900 font-medium">A short wait to</p>
                <p className="text-gray-900 font-medium">receive best offers</p>
              </div>

              <div className="w-24 h-0.5 bg-gray-300"></div>

              <div className="text-center">
                <div className="bg-gray-100 rounded-full p-6 w-20 h-20 mx-auto mb-4 flex items-center justify-center">
                  <Car className="w-10 h-10 text-gray-400" />
                </div>
                <p className="text-gray-600 font-medium">Select and pay</p>
              </div>
            </div>

            <div className="mt-12">
              <div className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-full text-sm">
                <Info className="w-4 h-4" />
                <span>You'll receive offers within 5-10 minutes</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WaitingForOffers;
