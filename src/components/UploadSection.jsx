import React, { useState } from 'react';
import { Upload, FileText, AlertCircle, Loader, Dna, ShoppingCart, LogIn } from 'lucide-react';
import { usePaymentContext } from '../hooks/usePaymentContext';
import { useAuth } from '../hooks/useAuth';
import { analyzeGeneticData } from '../services/geneticAnalysis';
import { validateFastaFile, validateFastaContent } from '../utils/validation';
import { ProgressLoader } from '../components/LoadingIndicator';
import CreditPurchase from './CreditPurchase';

const UploadSection = ({ onAnalysisComplete, userCredits, onAddCredits, userId }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [showPayment, setShowPayment] = useState(false);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  
  const { createSession } = usePaymentContext();
  const { user } = useAuth();

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    setError('');
    
    if (!file) return;

    try {
      const validation = validateFastaFile(file);
      if (!validation.isValid) {
        throw new Error(validation.error);
      }
      setSelectedFile(file);
    } catch (err) {
      setError(err.message);
      setSelectedFile(null);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) {
      setError('Please select a FASTA file first');
      return;
    }

    if (userCredits <= 0) {
      if (user) {
        setShowPayment(true);
      } else {
        setShowLoginPrompt(true);
      }
      return;
    }

    setAnalyzing(true);
    setProgress(0);
    setError('');

    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 500);

      const results = await analyzeGeneticData(selectedFile, userId);
      
      clearInterval(progressInterval);
      setProgress(100);
      
      setTimeout(() => {
        onAnalysisComplete(results);
        setAnalyzing(false);
        setProgress(0);
        setSelectedFile(null);
      }, 1000);

    } catch (err) {
      setError(err.message);
      setAnalyzing(false);
      setProgress(0);
    }
  };

  const handleBuyCredits = async () => {
    try {
      const result = await createSession();
      if (result.success) {
        onAddCredits(result.credits || 5);
        setShowPayment(false);
      } else {
        setError(result.error || 'Payment failed. Please try again.');
      }
    } catch (err) {
      setError(err.message || 'Payment failed. Please try again.');
    }
  };

  if (showPayment) {
    return <CreditPurchase onClose={() => setShowPayment(false)} />;
  }

  if (showLoginPrompt) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="glass-card p-8 rounded-xl text-center">
          <LogIn className="w-16 h-16 text-purple-400 mx-auto mb-6" />
          <h2 className="text-2xl font-bold text-white mb-4">Sign In Required</h2>
          <p className="text-white/70 mb-6">
            You need to sign in to purchase and manage credits for genetic analysis.
          </p>
          
          <div className="bg-white/10 p-6 rounded-lg mb-6">
            <p className="text-white mb-2">
              Sign in to access:
            </p>
            <ul className="text-white/70 text-left list-disc pl-6 space-y-2">
              <li>Free analysis credits for new users</li>
              <li>Ability to purchase additional credits</li>
              <li>Save and access your analysis history</li>
              <li>Personalized genetic insights</li>
            </ul>
          </div>

          <div className="flex space-x-4 justify-center">
            <button
              onClick={() => window.location.href = '#login'}
              className="bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 
                       text-white px-8 py-3 rounded-lg font-semibold transition-all duration-300"
            >
              Sign In
            </button>
            <button
              onClick={() => setShowLoginPrompt(false)}
              className="bg-white/10 hover:bg-white/20 text-white px-8 py-3 rounded-lg 
                       font-semibold transition-all duration-300"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-white mb-4">Upload Your Genetic Data</h1>
        <p className="text-white/70 text-lg">
          Upload your FASTA file to discover fascinating insights about your genetic traits
        </p>
      </div>

      <div className="glass-card p-8 rounded-xl">
        {!analyzing ? (
          <div className="space-y-6">
            {/* File Upload Area */}
            <div className="border-2 border-dashed border-white/30 rounded-xl p-12 text-center hover:border-white/50 transition-colors">
              <input
                type="file"
                accept=".fasta,.fa,.fna,.ffn,.faa,.frn"
                onChange={handleFileSelect}
                className="hidden"
                id="fasta-upload"
              />
              <label htmlFor="fasta-upload" className="cursor-pointer">
                <Upload className="w-16 h-16 text-white/50 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-white mb-2">
                  Choose FASTA file
                </h3>
                <p className="text-white/60">
                  Upload your genetic data file (.fasta, .fa, .fna, etc.)
                </p>
              </label>
            </div>

            {selectedFile && (
              <div className="bg-white/10 p-4 rounded-lg flex items-center space-x-3">
                <FileText className="w-6 h-6 text-green-400" />
                <div className="flex-1">
                  <p className="text-white font-medium">{selectedFile.name}</p>
                  <p className="text-white/60 text-sm">
                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div className="bg-red-500/20 border border-red-500/30 p-4 rounded-lg flex items-center space-x-3">
                <AlertCircle className="w-5 h-5 text-red-400" />
                <span className="text-red-200">{error}</span>
              </div>
            )}

            <button
              onClick={handleAnalyze}
              disabled={!selectedFile || userCredits <= 0}
              className="w-full bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 
                       hover:to-purple-600 disabled:from-gray-500 disabled:to-gray-600 
                       disabled:cursor-not-allowed text-white py-4 rounded-xl font-semibold 
                       transition-all duration-300 flex items-center justify-center space-x-2"
            >
              <Dna className="w-5 h-5" />
              <span>
                {userCredits <= 0 ? 'No Credits Remaining' : 'Analyze Genetic Data'}
              </span>
            </button>

            <div className="text-center text-white/60 text-sm">
              {userCredits > 0 ? (
                `${userCredits} analysis credits remaining`
              ) : (
                'Purchase credits to continue analyzing'
              )}
            </div>
            
            {userCredits <= 1 && user && (
              <div className="text-center">
                <button
                  onClick={() => setShowPayment(true)}
                  className="text-cyan-400 hover:text-cyan-300 font-medium"
                >
                  Purchase more credits
                </button>
              </div>
            )}
          </div>
        ) : (
          <ProgressLoader 
            progress={progress} 
            message="Analyzing Your Genetic Data" 
          />
        )}
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-6 rounded-xl text-center">
          <Upload className="w-8 h-8 text-cyan-400 mx-auto mb-3" />
          <h4 className="text-white font-semibold mb-2">FASTA Upload</h4>
          <p className="text-white/60 text-sm">
            Upload your genetic sequence data in standard FASTA format
          </p>
        </div>
        
        <div className="glass-card p-6 rounded-xl text-center">
          <Dna className="w-8 h-8 text-purple-400 mx-auto mb-3" />
          <h4 className="text-white font-semibold mb-2">SNP Analysis</h4>
          <p className="text-white/60 text-sm">
            Advanced scanning for Single Nucleotide Polymorphisms and genetic markers
          </p>
        </div>
        
        <div className="glass-card p-6 rounded-xl text-center">
          <FileText className="w-8 h-8 text-green-400 mx-auto mb-3" />
          <h4 className="text-white font-semibold mb-2">Trait Prediction</h4>
          <p className="text-white/60 text-sm">
            Generate personalized trait predictions based on your genetic profile
          </p>
        </div>
      </div>
    </div>
  );
};

export default UploadSection;
