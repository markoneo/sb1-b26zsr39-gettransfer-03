import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import LandingPage from './components/Landing/LandingPage';
import AuthScreen from './components/Auth/AuthScreen';
import PostSubmissionModal from './components/Auth/PostSubmissionModal';
import ClientDashboard from './components/Client/ClientDashboard';
import DriverDashboard from './components/Driver/DriverDashboard';
import AdminDashboard from './components/Admin/AdminDashboard';

type AppState = 'landing' | 'auth' | 'dashboard';
const AppContent: React.FC = () => {
  const { user, loading, storePendingRequest } = useAuth();
  const [appState, setAppState] = React.useState<AppState>('landing');
  const [authMode, setAuthMode] = React.useState<'client' | 'driver'>('client');
  const [showPostSubmissionModal, setShowPostSubmissionModal] = React.useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Transfer Marketplace...</p>
        </div>
      </div>
    );
  }

  // If user is authenticated, show their dashboard
  if (user) {
    switch (user.role) {
      case 'client':
        return <ClientDashboard />;
      case 'driver':
        return <DriverDashboard />;
      case 'admin':
        return <AdminDashboard />;
      default:
        return <ClientDashboard />;
    }
  }

  const handleGetOffers = (formData: any) => {
    storePendingRequest(formData);
    setShowPostSubmissionModal(true);
  };

  const handleDriverLogin = () => {
    setAuthMode('driver');
    setAppState('auth');
  };

  const handleClientLogin = () => {
    setAuthMode('client');
    setAppState('auth');
  };

  const handleBackToLanding = () => {
    setAppState('landing');
  };

  const handleCloseModal = () => {
    setShowPostSubmissionModal(false);
  };

  if (appState === 'auth') {
    return <AuthScreen userType={authMode} onBack={handleBackToLanding} />;
  }

  return (
    <>
      <LandingPage
        onGetOffers={handleGetOffers}
        onDriverLogin={handleDriverLogin}
        onClientLogin={handleClientLogin}
      />
      {showPostSubmissionModal && <PostSubmissionModal onClose={handleCloseModal} />}
    </>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;