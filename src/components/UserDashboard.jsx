import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { getUserAnalysisHistory } from '../services/geneticAnalysis';
import { BarChart3, User, Coins, Clock, FileText, Download, ExternalLink } from 'lucide-react';
import CreditPurchase from './CreditPurchase';

const UserDashboard = ({ onViewAnalysis }) => {
  const { user, profile, credits } = useAuth();
  const [analysisHistory, setAnalysisHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreditPurchase, setShowCreditPurchase] = useState(false);

  useEffect(() => {
    const fetchHistory = async () => {
      if (!user) return;
      
      try {
        setLoading(true);
        const history = await getUserAnalysisHistory(user.id);
        setAnalysisHistory(history);
      } catch (err) {
        console.error('Failed to fetch analysis history:', err);
        setError('Failed to load your analysis history');
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [user]);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-white mb-4">Your Dashboard</h1>
        <p className="text-white/70 text-lg max-w-2xl mx-auto">
          Manage your account, view your analysis history, and purchase credits
        </p>
      </div>

      {/* User Profile & Credits */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-6 rounded-xl col-span-2">
          <h2 className="text-xl font-semibold text-white mb-4 flex items-center">
            <User className="w-5 h-5 text-cyan-400 mr-2" />
            Profile Information
          </h2>
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-white/10 rounded-lg">
              <div>
                <p className="text-white/60 text-sm">Email</p>
                <p className="text-white font-medium">{user?.email || 'Not available'}</p>
              </div>
              <div className="mt-2 md:mt-0">
                <p className="text-white/60 text-sm">Name</p>
                <p className="text-white font-medium">{profile?.name || 'Not available'}</p>
              </div>
              <div className="mt-2 md:mt-0">
                <p className="text-white/60 text-sm">Member Since</p>
                <p className="text-white font-medium">
                  {user?.created_at ? formatDate(user.created_at) : 'Not available'}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="glass-card p-6 rounded-xl">
          <h2 className="text-xl font-semibold text-white mb-4 flex items-center">
            <Coins className="w-5 h-5 text-yellow-400 mr-2" />
            Analysis Credits
          </h2>
          <div className="text-center p-4 bg-white/10 rounded-lg">
            <div className="text-4xl font-bold text-white mb-2">{credits}</div>
            <p className="text-white/60 mb-4">Available Credits</p>
            <button
              onClick={() => setShowCreditPurchase(true)}
              className="w-full bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 text-white py-2 rounded-lg font-semibold transition-all"
            >
              Purchase More Credits
            </button>
          </div>
        </div>
      </div>

      {/* Analysis History */}
      <div className="glass-card p-6 rounded-xl">
        <h2 className="text-xl font-semibold text-white mb-6 flex items-center">
          <Clock className="w-5 h-5 text-purple-400 mr-2" />
          Analysis History
        </h2>

        {loading ? (
          <div className="text-center p-8">
            <div className="w-8 h-8 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-white/70">Loading your analysis history...</p>
          </div>
        ) : error ? (
          <div className="text-center p-8 text-red-300">{error}</div>
        ) : analysisHistory.length === 0 ? (
          <div className="text-center p-8 text-white/70">
            <FileText className="w-12 h-12 mx-auto mb-4 text-white/30" />
            <p>You haven't performed any analyses yet.</p>
            <button
              onClick={() => window.location.href = '#upload'}
              className="mt-4 bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg font-medium transition-all"
            >
              Start Your First Analysis
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {analysisHistory.map((analysis) => (
              <div
                key={analysis.id}
                className="p-4 bg-white/10 rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
                onClick={() => onViewAnalysis(analysis.id)}
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between">
                  <div className="flex items-center">
                    <BarChart3 className="w-5 h-5 text-cyan-400 mr-3" />
                    <div>
                      <p className="text-white font-medium">{analysis.filename}</p>
                      <p className="text-white/60 text-sm">
                        {formatDate(analysis.analysis_date)}
                      </p>
                    </div>
                  </div>
                  <div className="mt-2 md:mt-0 flex items-center space-x-2">
                    <span className="text-white/60 text-sm">
                      {analysis.snps_found} SNPs • {analysis.traits?.length || 0} Traits
                    </span>
                    <div className="flex space-x-2">
                      <button
                        className="p-1 text-cyan-400 hover:text-cyan-300 transition-colors"
                        title="Download Results"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        className="p-1 text-purple-400 hover:text-purple-300 transition-colors"
                        title="View Details"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Credit Purchase Modal */}
      {showCreditPurchase && (
        <CreditPurchase onClose={() => setShowCreditPurchase(false)} />
      )}
    </div>
  );
};

export default UserDashboard;

