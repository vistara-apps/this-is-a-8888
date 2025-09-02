import React from 'react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { Dna, Home, Upload, FileText, Coins } from 'lucide-react';

const Header = ({ currentView, setCurrentView, userCredits }) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'upload', label: 'Upload', icon: Upload },
  ];

  return (
    <header className="glass-card border-b border-white/20">
      <div className="container mx-auto px-6 py-4 max-w-7xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-8">
            <div 
              className="flex items-center space-x-3 cursor-pointer"
              onClick={() => setCurrentView('dashboard')}
            >
              <Dna className="w-8 h-8 text-cyan-400" />
              <h1 className="text-2xl font-bold text-white">Gene Genie</h1>
            </div>
            
            <nav className="flex items-center space-x-6">
              {navItems.map(item => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => setCurrentView(item.id)}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-300 ${
                      currentView === item.id 
                        ? 'bg-white/20 text-white' 
                        : 'text-white/70 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 px-4 py-2 bg-white/10 rounded-lg">
              <Coins className="w-4 h-4 text-yellow-400" />
              <span className="text-white font-medium">{userCredits} credits</span>
            </div>
            <ConnectButton />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;