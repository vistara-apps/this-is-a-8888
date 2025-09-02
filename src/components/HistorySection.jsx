import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { getUserAnalysisHistory, getAnalysisById } from '../services/geneticAnalysis';
import { BarChart3, Clock, Search, Download, ChevronLeft, Filter } from 'lucide-react';
import ResultsSection from './ResultsSection';

const HistorySection = ({ setCurrentView }) => {
  const { user } = useAuth();
  const [analyses, setAnalyses] = useState([]);
  const [filteredAnalyses, setFilteredAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAnalysis, setSelectedAnalysis] = useState(null);
  const [selectedFilter, setSelectedFilter] = useState('all');

  useEffect(() => {
    const fetchHistory = async () => {
      if (!user) return;
      
      try {
        setLoading(true);
        const history = await getUserAnalysisHistory(user.id);
        setAnalyses(history);
        setFilteredAnalyses(history);
      } catch (err) {
        console.error('Failed to fetch analysis history:', err);
        setError('Failed to load your analysis history');
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [user]);

  useEffect(() => {
    // Apply search and filters
    let filtered = [...analyses];
    
    // Apply search term
    if (searchTerm) {
      filtered = filtered.filter(analysis => 
        analysis.filename.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Apply filter
    if (selectedFilter === 'recent') {
      // Last 7 days
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      filtered = filtered.filter(analysis => 
        new Date(analysis.analysis_date) >= sevenDaysAgo
      );
    } else if (selectedFilter === 'month') {
      // Last 30 days
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      filtered = filtered.filter(analysis => 
        new Date(analysis.analysis_date) >= thirtyDaysAgo
      );
    }
    
    setFilteredAnalyses(filtered);
  }, [searchTerm, selectedFilter, analyses]);

  const handleViewAnalysis = async (analysisId) => {
    try {
      setLoading(true);
      const result = await getAnalysisById(analysisId);
      setSelectedAnalysis(result);
    } catch (err) {
      console.error('Failed to fetch analysis details:', err);
      setError('Failed to load analysis details');
    } finally {
      setLoading(false);
    }
  };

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

  const downloadAnalysis = (analysis) => {
    const data = JSON.stringify(analysis, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gene-analysis-${analysis.filename}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (selectedAnalysis) {
    return (
      <div>
        <button
          onClick={() => setSelectedAnalysis(null)}
          className="mb-6 flex items-center text-white/70 hover:text-white transition-colors"
        >
          <ChevronLeft className="w-5 h-5 mr-1" />
          Back to History
        </button>
        <ResultsSection
          results={selectedAnalysis}
          setCurrentView={() => setSelectedAnalysis(null)}
        />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-white mb-4">Analysis History</h1>
        <p className="text-white/70 text-lg max-w-2xl mx-auto">
          View and manage your previous genetic analyses
        </p>
      </div>

      {/* Search and Filters */}
      <div className="glass-card p-6 rounded-xl">
        <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4">
          <div className="flex-1 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-white/50" />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by filename..."
              className="bg-white/10 border border-white/20 text-white rounded-lg block w-full pl-10 p-2.5 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
            />
          </div>
          
          <div className="flex items-center space-x-2">
            <Filter className="h-5 w-5 text-white/70" />
            <select
              value={selectedFilter}
              onChange={(e) => setSelectedFilter(e.target.value)}
              className="bg-white/10 border border-white/20 text-white rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
            >
              <option value="all">All Time</option>
              <option value="recent">Last 7 Days</option>
              <option value="month">Last 30 Days</option>
            </select>
          </div>
        </div>
      </div>

      {/* Analysis List */}
      <div className="glass-card p-6 rounded-xl">
        <h2 className="text-xl font-semibold text-white mb-6 flex items-center">
          <Clock className="w-5 h-5 text-purple-400 mr-2" />
          Your Analyses
        </h2>

        {loading ? (
          <div className="text-center p-8">
            <div className="w-8 h-8 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-white/70">Loading your analysis history...</p>
          </div>
        ) : error ? (
          <div className="text-center p-8 text-red-300">{error}</div>
        ) : filteredAnalyses.length === 0 ? (
          <div className="text-center p-8 text-white/70">
            <p>No analyses found.</p>
            <button
              onClick={() => setCurrentView('upload')}
              className="mt-4 bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 text-white px-6 py-2 rounded-lg font-medium transition-all"
            >
              Start New Analysis
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredAnalyses.map((analysis) => (
              <div
                key={analysis.id}
                className="p-4 bg-white/10 rounded-lg hover:bg-white/15 transition-colors"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between">
                  <div className="flex items-center cursor-pointer" onClick={() => handleViewAnalysis(analysis.id)}>
                    <BarChart3 className="w-5 h-5 text-cyan-400 mr-3" />
                    <div>
                      <p className="text-white font-medium">{analysis.filename}</p>
                      <p className="text-white/60 text-sm">
                        {formatDate(analysis.analysis_date)}
                      </p>
                    </div>
                  </div>
                  <div className="mt-2 md:mt-0 flex items-center space-x-4">
                    <span className="text-white/60 text-sm">
                      {analysis.snps_found} SNPs • {analysis.traits?.length || 0} Traits
                    </span>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => downloadAnalysis(analysis)}
                        className="p-2 bg-white/10 hover:bg-white/20 text-cyan-400 hover:text-cyan-300 rounded-lg transition-colors"
                        title="Download Results"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleViewAnalysis(analysis.id)}
                        className="p-2 bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 text-white rounded-lg transition-colors"
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default HistorySection;

