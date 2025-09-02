import React, { useState } from 'react';
import { Upload, FileText, AlertCircle, Loader, Dna, ShoppingCart } from 'lucide-react';
import { usePaymentContext } from '../hooks/usePaymentContext';
import { analyzeGeneticData } from '../services/geneticAnalysis';

const UploadSection = ({ onAnalysisComplete, userCredits, onAddCredits }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [showPayment, setShowPayment] = useState(false);
  const { createSession } = usePaymentContext();

  const validateFASTAFile = (file) => {
    if (!file.name.toLowerCase().endsWith('.fasta') && !file.name.toLowerCase().endsWith('.fa')) {
      throw new Error('Please upload a valid FASTA file (.fasta or .fa extension)');
    }
    if (file.size > 10 * 1024 * 1024) { // 10MB limit
      throw new Error('File size must be less than 10MB');
    }
  };

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    setError('');
    
    if (!file) return;

    try {
      validateFASTAFile(file);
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
      setShowPayment(true);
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

      const results = await analyzeGeneticData(selectedFile);
      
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
      await createSession();
      onAddCredits(5); // Add 5 credits after payment
      setShowPayment(false);
    } catch (err) {
      setError('Payment failed. Please try again.');
    }
  };

  if (showPayment) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="glass-card p-8 rounded-xl text-center">
          <ShoppingCart className="w-16 h-16 text-purple-400 mx-auto mb-6" />
          <h2 className="text-2xl font-bold text-white mb-4">Purchase Additional Credits</h2>
          <p className="text-white/70 mb-6">
            You've used all your free scans. Purchase more credits to continue analyzing your genetic data.
          </p>
          
          <div className="bg-white/10 p-6 rounded-lg mb-6">
            <div className="text-3xl font-bold text-white mb-2">$0.001</div>
            <div className="text-white/70">5 Additional Scans</div>
          </div>

          <div className="flex space-x-4 justify-center">
            <button
              onClick={handleBuyCredits}
              className="bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 
                       text-white px-8 py-3 rounded-lg font-semibold transition-all duration-300"
            >
              Purchase Credits
            </button>
            <button
              onClick={() => setShowPayment(false)}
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
                accept=".fasta,.fa"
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
                  Upload your genetic data file (.fasta or .fa format)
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
                `${userCredits} free analysis remaining`
              ) : (
                'Purchase credits to continue analyzing'
              )}
            </div>
          </div>
        ) : (
          <div className="text-center space-y-6">
            <Loader className="w-16 h-16 text-cyan-400 mx-auto animate-spin" />
            <h3 className="text-2xl font-semibold text-white">Analyzing Your Genetic Data</h3>
            <p className="text-white/70">
              Scanning for genetic patterns and SNPs...
            </p>
            
            <div className="w-full bg-white/20 rounded-full h-3">
              <div 
                className="bg-gradient-to-r from-cyan-500 to-purple-500 h-3 rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-white/60">{progress}% complete</p>
          </div>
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