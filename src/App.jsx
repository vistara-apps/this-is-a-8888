import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import UploadSection from './components/UploadSection';
import ResultsSection from './components/ResultsSection';
import UserDashboard from './components/UserDashboard';
import HistorySection from './components/HistorySection';
import AuthModal from './components/Auth/AuthModal';
import ErrorBoundary from './components/ErrorBoundary';
import { FullScreenLoader } from './components/LoadingIndicator';
import { PaymentProvider } from './contexts/PaymentContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';

const AppContent = () => {
  const [currentView, setCurrentView] = useState('dashboard');
  const [analysisResults, setAnalysisResults] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [selectedAnalysisId, setSelectedAnalysisId] = useState(null);
  
  const { user, credits, loading, useCredits, addCredits } = useAuth();

  const handleAnalysisComplete = async (results) => {
    setAnalysisResults(results);
    setCurrentView('results');
    
    // Use a credit if user is authenticated
    if (user) {
      try {
        await useCredits(1);
      } catch (error) {
        console.error('Failed to use credit:', error);
      }
    }
  };

  const handleAddCredits = async (amount) => {
    if (user) {
      try {
        await addCredits(amount);
      } catch (error) {
        console.error('Failed to add credits:', error);
      }
    }
  };

  const handleViewAnalysis = (analysisId) => {
    setSelectedAnalysisId(analysisId);
    setCurrentView('view-analysis');
  };

  const handleLogin = () => {
    setShowAuthModal(true);
  };

  if (loading) {
    return <FullScreenLoader message="Loading application..." />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-purple-800">
      <Header 
        currentView={currentView} 
        setCurrentView={setCurrentView}
        userCredits={credits}
        onLogin={handleLogin}
      />
      
      <main className="container mx-auto px-6 py-8 max-w-7xl">
        <ErrorBoundary>
          {currentView === 'dashboard' && (
            <Dashboard 
              setCurrentView={setCurrentView}
              userCredits={credits}
            />
          )}
          
          {currentView === 'upload' && (
            <UploadSection 
              onAnalysisComplete={handleAnalysisComplete}
              userCredits={credits}
              onAddCredits={handleAddCredits}
              userId={user?.id}
            />
          )}
          
          {currentView === 'results' && analysisResults && (
            <ResultsSection 
              results={analysisResults}
              setCurrentView={setCurrentView}
              userId={user?.id}
            />
          )}
          
          {currentView === 'profile' && (
            <UserDashboard 
              onViewAnalysis={handleViewAnalysis}
            />
          )}
          
          {currentView === 'history' && (
            <HistorySection 
              setCurrentView={setCurrentView}
            />
          )}
          
          {currentView === 'view-analysis' && selectedAnalysisId && (
            <HistorySection 
              setCurrentView={setCurrentView}
              initialAnalysisId={selectedAnalysisId}
            />
          )}
        </ErrorBoundary>
      </main>
      
      {showAuthModal && (
        <AuthModal 
          isOpen={showAuthModal} 
          onClose={() => setShowAuthModal(false)} 
        />
      )}
    </div>
  );
};

function App() {
  return (
    <ErrorBoundary showErrorDetails={false}>
      <AuthProvider>
        <PaymentProvider>
          <AppContent />
        </PaymentProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
