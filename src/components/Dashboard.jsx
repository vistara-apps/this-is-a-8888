import React from 'react';
import { Upload, BarChart3, Users, TrendingUp, Dna, Sparkles, Zap } from 'lucide-react';

const Dashboard = ({ setCurrentView, userCredits }) => {
  const stats = [
    { label: 'DNA Analysis', value: '14,329', change: '+12%', icon: BarChart3, color: 'text-blue-400' },
    { label: 'SNP Variations', value: '847', change: '+5%', icon: TrendingUp, color: 'text-green-400' },
    { label: 'Trait Predictions', value: '23', change: '+8%', icon: Sparkles, color: 'text-purple-400' },
    { label: 'Active Users', value: '1,234', change: '+15%', icon: Users, color: 'text-cyan-400' },
  ];

  const recentAnalyses = [
    { id: 1, file: 'sample_dna_001.fasta', traits: ['Brown Eyes', 'Lactose Tolerant'], date: '2024-01-15' },
    { id: 2, file: 'genetic_data_v2.fasta', traits: ['Caffeine Sensitivity', 'Athletic Performance'], date: '2024-01-14' },
    { id: 3, file: 'personal_genome.fasta', traits: ['Hair Texture', 'Sweet Taste Preference'], date: '2024-01-13' },
  ];

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="text-center space-y-6">
        <h1 className="text-5xl font-bold text-white leading-tight">
          Unlock your DNA's secrets for<br />
          <span className="gradient-text">fun trait predictions</span>
        </h1>
        <p className="text-xl text-white/80 max-w-2xl mx-auto">
          Upload your genetic data and discover fascinating insights about your traits, 
          ancestry, and unique genetic markers through our advanced analysis engine.
        </p>
        <div className="flex items-center justify-center space-x-4">
          <button
            onClick={() => setCurrentView('upload')}
            className="flex items-center space-x-2 bg-gradient-to-r from-cyan-500 to-purple-500 
                     hover:from-cyan-600 hover:to-purple-600 text-white px-8 py-4 rounded-xl 
                     font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg"
          >
            <Upload className="w-5 h-5" />
            <span>Start DNA Analysis</span>
          </button>
          <div className="text-white/60">
            {userCredits} free scans remaining
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="glass-card p-6 rounded-xl">
              <div className="flex items-center justify-between mb-4">
                <Icon className={`w-8 h-8 ${stat.color}`} />
                <span className="text-green-400 text-sm font-medium">{stat.change}</span>
              </div>
              <div className="space-y-1">
                <p className="text-3xl font-bold text-white">{stat.value}</p>
                <p className="text-white/60 text-sm">{stat.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Analyses & Features */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Analyses */}
        <div className="glass-card p-6 rounded-xl">
          <h3 className="text-xl font-semibold text-white mb-6 flex items-center space-x-2">
            <BarChart3 className="w-5 h-5 text-cyan-400" />
            <span>Recent Analyses</span>
          </h3>
          <div className="space-y-4">
            {recentAnalyses.map(analysis => (
              <div key={analysis.id} className="bg-white/10 p-4 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-white font-medium">{analysis.file}</span>
                  <span className="text-white/60 text-sm">{analysis.date}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {analysis.traits.map((trait, idx) => (
                    <span 
                      key={idx}
                      className="px-2 py-1 bg-purple-500/30 text-purple-200 text-xs rounded-full"
                    >
                      {trait}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Features */}
        <div className="glass-card p-6 rounded-xl">
          <h3 className="text-xl font-semibold text-white mb-6 flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-purple-400" />
            <span>What You'll Discover</span>
          </h3>
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <Dna className="w-5 h-5 text-cyan-400 mt-1" />
              <div>
                <h4 className="text-white font-medium">Genetic Patterns</h4>
                <p className="text-white/60 text-sm">Identify unique SNPs and genetic variations</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <Zap className="w-5 h-5 text-yellow-400 mt-1" />
              <div>
                <h4 className="text-white font-medium">Trait Predictions</h4>
                <p className="text-white/60 text-sm">Fun predictions about physical and behavioral traits</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <BarChart3 className="w-5 h-5 text-green-400 mt-1" />
              <div>
                <h4 className="text-white font-medium">Detailed Reports</h4>
                <p className="text-white/60 text-sm">Comprehensive analysis with confidence scores</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;