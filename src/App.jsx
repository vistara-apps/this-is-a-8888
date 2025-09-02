import React, { useState } from 'react';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import UploadSection from './components/UploadSection';
import ResultsSection from './components/ResultsSection';
import { PaymentProvider } from './contexts/PaymentContext';

function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [analysisResults, setAnalysisResults] = useState(null);
  const [userCredits, setUserCredits] = useState(3); // Free credits

  const handleAnalysisComplete = (results) => {
    setAnalysisResults(results);
    setCurrentView('results');
    setUserCredits(prev => Math.max(0, prev - 1));
  };

  const handleAddCredits = (credits) => {
    setUserCredits(prev => prev + credits);
  };

  return (
    <PaymentProvider>
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-purple-800">
        <Header 
          currentView={currentView} 
          setCurrentView={setCurrentView}
          userCredits={userCredits}
        />
        
        <main className="container mx-auto px-6 py-8 max-w-7xl">
          {currentView === 'dashboard' && (
            <Dashboard 
              setCurrentView={setCurrentView}
              userCredits={userCredits}
            />
          )}
          
          {currentView === 'upload' && (
            <UploadSection 
              onAnalysisComplete={handleAnalysisComplete}
              userCredits={userCredits}
              onAddCredits={handleAddCredits}
            />
          )}
          
          {currentView === 'results' && analysisResults && (
            <ResultsSection 
              results={analysisResults}
              setCurrentView={setCurrentView}
            />
          )}
        </main>
      </div>
    </PaymentProvider>
  );
}

export default App;