import React, { createContext, useContext, useState, useEffect } from 'react';
import { AuthContextType, User } from '../types';
import { supabase, Profile } from '../lib/supabase';

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [pendingRequest, setPendingRequest] = useState<any>(null);
  const [useLocalAuth, setUseLocalAuth] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        loadUserProfile(session.user.id);
      } else {
        setLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        loadUserProfile(session.user.id);
      } else {
        setUser(null);
        setToken(null);
      }
    });

    const storedPendingRequest = localStorage.getItem('pendingTransferRequest');
    if (storedPendingRequest) {
      setPendingRequest(JSON.parse(storedPendingRequest));
    }

    return () => subscription.unsubscribe();
  }, []);

  const loadUserProfile = async (userId: string) => {
    try {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (error) throw error;

      if (profile) {
        const userData: User & { isBlocked?: boolean } = {
          id: profile.id,
          email: '',
          fullName: profile.full_name,
          phone: profile.phone,
          role: profile.role,
          isActive: profile.is_approved,
          isBlocked: profile.is_blocked,
          createdAt: profile.created_at
        };

        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          userData.email = session.user.email || '';
          setToken(session.access_token);
        }

        setUser(userData);
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  };


  const storePendingRequest = (requestData: any) => {
    localStorage.setItem('pendingTransferRequest', JSON.stringify(requestData));
    setPendingRequest(requestData);
  };

  const clearPendingRequest = () => {
    localStorage.removeItem('pendingTransferRequest');
    setPendingRequest(null);
  };

  const submitPendingRequestToDb = async (userId: string) => {
    if (!pendingRequest) return null;

    try {
      const { data, error } = await supabase
        .from('transfer_requests')
        .insert([{
          client_id: userId,
          pickup_location: pendingRequest.pickupAddress,
          dropoff_location: pendingRequest.dropoffAddress,
          pickup_date: pendingRequest.pickupDate,
          pickup_time: pendingRequest.pickupTime,
          passengers: parseInt(pendingRequest.passengerCount),
          luggage: 0,
          vehicle_type: pendingRequest.vehicleType,
          client_full_name: pendingRequest.fullName,
          client_phone: pendingRequest.phoneNumber,
          client_email: pendingRequest.email,
          status: 'pending'
        }])
        .select()
        .single();

      if (error) throw error;

      clearPendingRequest();
      return data;
    } catch (error) {
      console.error('Error submitting pending request:', error);
      return null;
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (authError) throw authError;
      if (!authData.user) throw new Error('Login failed');

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authData.user.id)
        .maybeSingle();

      if (profileError) throw profileError;
      if (!profile) throw new Error('Profile not found');

      if (profile.role === 'driver' && !profile.is_approved) {
        await supabase.auth.signOut();
        throw new Error('Your driver account is pending admin approval');
      }

      const userData: User & { isBlocked?: boolean } = {
        id: profile.id,
        email: authData.user.email || '',
        fullName: profile.full_name,
        phone: profile.phone,
        role: profile.role,
        isActive: profile.is_approved,
        isBlocked: profile.is_blocked,
        createdAt: profile.created_at
      };

      setToken(authData.session.access_token);
      setUser(userData);

      if (userData.role === 'client' && pendingRequest) {
        await submitPendingRequestToDb(userData.id);
      }
    } catch (error: any) {
      throw new Error(error.message || 'Login failed');
    }
  };

  const register = async (email: string, password: string, fullName: string, phone?: string, role: string = 'client') => {
    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            phone: phone || '',
            role: role
          }
        }
      });

      if (authError) throw authError;
      if (!authData.user) throw new Error('Registration failed');

      if (role === 'driver') {
        await supabase.auth.signOut();
        throw new Error('DRIVER_PENDING_APPROVAL');
      }

      await login(email, password);

      if (role === 'client' && pendingRequest) {
        await submitPendingRequestToDb(authData.user.id);
      }
    } catch (error: any) {
      if (error.message === 'DRIVER_PENDING_APPROVAL') {
        throw new Error('Registration successful! Your account is pending admin approval. You will be notified once approved.');
      }
      throw new Error(error.message || 'Registration failed');
    }
  };

  const submitPendingRequest = async (authToken: string) => {
    if (!pendingRequest) return;
    
    try {
      // Mock API call - simulate successful submission
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Store the request in localStorage as a mock
      const existingRequests = JSON.parse(localStorage.getItem('mockTransferRequests') || '[]');
      const newRequest = {
        ...pendingRequest,
        id: Date.now(),
        clientId: user?.id,
        passengerCount: parseInt(pendingRequest.passengerCount),
        status: 'active',
        createdAt: new Date().toISOString()
      };
      
      existingRequests.push(newRequest);
      localStorage.setItem('mockTransferRequests', JSON.stringify(existingRequests));
      
      clearPendingRequest();
    } catch (error) {
      console.error('Error submitting pending request:', error);
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
    localStorage.removeItem('pendingTransferRequest');
    setToken(null);
    setUser(null);
    setPendingRequest(null);
    setUseLocalAuth(false);
  };

  const value = {
    user,
    token,
    login,
    register,
    logout,
    loading,
    pendingRequest,
    storePendingRequest,
    clearPendingRequest,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};