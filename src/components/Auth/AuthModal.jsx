import React, { useState } from 'react';
import { X } from 'lucide-react';
import Login from './Login';
import Register from './Register';
import ResetPassword from './ResetPassword';

const AuthModal = ({ isOpen, onClose }) => {
  const [currentView, setCurrentView] = useState('login');

  if (!isOpen) return null;

  const handleToggleView = (view) => {
    setCurrentView(view);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="relative w-full max-w-md">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors"
          aria-label="Close"
        >
          <X className="w-6 h-6" />
        </button>

        {currentView === 'login' && <Login onToggleView={handleToggleView} />}
        {currentView === 'register' && <Register onToggleView={handleToggleView} />}
        {currentView === 'reset-password' && <ResetPassword onToggleView={handleToggleView} />}
      </div>
    </div>
  );
};

export default AuthModal;

