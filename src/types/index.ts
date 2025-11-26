export interface User {
  id: number;
  email: string;
  fullName: string;
  phone?: string;
  role: 'client' | 'driver' | 'admin';
  isActive: boolean;
  createdAt: string;
}

export interface DriverProfile {
  id: number;
  userId: number;
  licenseNumber?: string;
  vehicleType: 'standard' | 'executive' | 'van' | 'premium';
  vehicleMake?: string;
  vehicleModel?: string;
  vehicleYear?: number;
  vehiclePlate?: string;
  rating: number;
  totalTrips: number;
  isApproved: boolean;
  profilePhotoUrl?: string;
  vehiclePhotoUrl?: string;
  bio?: string;
}

export interface TransferRequest {
  id: number;
  clientId: number;
  pickupAddress: string;
  dropoffAddress: string;
  pickupDate: string;
  pickupTime: string;
  passengerCount: number;
  vehicleType: 'standard' | 'executive' | 'van' | 'premium';
  flightNumber?: string;
  childSeat: boolean;
  boosterSeat: boolean;
  specialNotes?: string;
  status: 'active' | 'assigned' | 'completed' | 'cancelled';
  selectedOfferId?: number;
  createdAt: string;
  clientName?: string;
  clientEmail?: string;
}

export interface Offer {
  id: number;
  transferRequestId: number;
  driverId: number;
  price: number;
  currency: string;
  message?: string;
  status: 'pending' | 'selected' | 'rejected';
  createdAt: string;
  driverName?: string;
  vehicleType?: string;
  vehicleMake?: string;
  vehicleModel?: string;
  rating?: number;
  totalTrips?: number;
  pickupAddress?: string;
  dropoffAddress?: string;
  pickupDate?: string;
  pickupTime?: string;
  requestStatus?: string;
}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, fullName: string, phone?: string, role?: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
  pendingRequest: any;
  storePendingRequest: (requestData: any) => void;
  clearPendingRequest: () => void;
}