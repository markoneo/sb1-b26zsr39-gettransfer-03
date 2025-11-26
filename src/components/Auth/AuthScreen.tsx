import React, { useState } from 'react';
import { Car, ArrowLeft } from 'lucide-react';
import LoginForm from './LoginForm';
import RegisterForm from './RegisterForm';

type AuthMode = 'login' | 'register';

interface AuthScreenProps {
  userType: 'client' | 'driver';
  onBack?: () => void;
}

const AuthScreen: React.FC<AuthScreenProps> = ({ userType, onBack }) => {
  const [mode, setMode] = useState<AuthMode>('login');

  if (mode === 'login') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        {onBack && (
          <div className="pt-4 pl-4">
            <button
              onClick={onBack}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors duration-200"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to home</span>
            </button>
          </div>
        )}
        <LoginForm 
          userType={userType} 
          onSwitchToRegister={() => setMode('register')}
        />
      </div>
    );
  }

  if (mode === 'register') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        {onBack && (
          <div className="pt-4 pl-4">
            <button
              onClick={onBack}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors duration-200"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to home</span>
            </button>
          </div>
        )}
        <RegisterForm 
          userType={userType} 
          onSwitchToLogin={() => setMode('login')}
        />
      </div>
    );
  }

};

export default AuthScreen;