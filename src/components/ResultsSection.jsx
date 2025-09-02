import React from 'react';
import { Download, Share2, BarChart3, Dna, Eye, Coffee, Heart, Zap } from 'lucide-react';

const ResultsSection = ({ results, setCurrentView }) => {
  const getTraitIcon = (trait) => {
    const iconMap = {
      'Eye Color': Eye,
      'Caffeine Sensitivity': Coffee,
      'Athletic Performance': Heart,
      'Lactose Tolerance': Zap,
    };
    return iconMap[trait] || Dna;
  };

  const getConfidenceColor = (confidence) => {
    if (confidence >= 80) return 'text-green-400';
    if (confidence >= 60) return 'text-yellow-400';
    return 'text-red-400';
  };

  const downloadReport = () => {
    const reportData = {
      filename: results.filename,
      analysisDate: results.analysisDate,
      snpsFound: results.snpsFound,
      traits: results.traits,
      patterns: results.patterns
    };
    
    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gene-analysis-${results.filename}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-white">Your Genetic Analysis Results</h1>
        <p className="text-white/70 text-lg">
          Analysis completed for {results.filename}
        </p>
        <div className="flex items-center justify-center space-x-4">
          <button
            onClick={downloadReport}
            className="flex items-center space-x-2 bg-white/10 hover:bg-white/20 text-white 
                     px-6 py-3 rounded-lg transition-all duration-300"
          >
            <Download className="w-4 h-4" />
            <span>Download Report</span>
          </button>
          <button
            onClick={() => setCurrentView('upload')}
            className="flex items-center space-x-2 bg-gradient-to-r from-cyan-500 to-purple-500 
                     hover:from-cyan-600 hover:to-purple-600 text-white px-6 py-3 rounded-lg 
                     transition-all duration-300"
          >
            <span>Analyze Another File</span>
          </button>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="glass-card p-6 rounded-xl text-center">
          <BarChart3 className="w-8 h-8 text-cyan-400 mx-auto mb-3" />
          <div className="text-2xl font-bold text-white">{results.snpsFound}</div>
          <div className="text-white/60 text-sm">SNPs Identified</div>
        </div>
        
        <div className="glass-card p-6 rounded-xl text-center">
          <Dna className="w-8 h-8 text-purple-400 mx-auto mb-3" />
          <div className="text-2xl font-bold text-white">{results.traits.length}</div>
          <div className="text-white/60 text-sm">Traits Predicted</div>
        </div>
        
        <div className="glass-card p-6 rounded-xl text-center">
          <Eye className="w-8 h-8 text-green-400 mx-auto mb-3" />
          <div className="text-2xl font-bold text-white">{results.patterns.length}</div>
          <div className="text-white/60 text-sm">Patterns Found</div>
        </div>
        
        <div className="glass-card p-6 rounded-xl text-center">
          <Zap className="w-8 h-8 text-yellow-400 mx-auto mb-3" />
          <div className="text-2xl font-bold text-white">
            {Math.round(results.traits.reduce((sum, trait) => sum + trait.confidence, 0) / results.traits.length)}%
          </div>
          <div className="text-white/60 text-sm">Avg Confidence</div>
        </div>
      </div>

      {/* Trait Predictions */}
      <div className="glass-card p-8 rounded-xl">
        <h2 className="text-2xl font-semibold text-white mb-6 flex items-center space-x-2">
          <Dna className="w-6 h-6 text-purple-400" />
          <span>Trait Predictions</span>
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {results.traits.map((trait, index) => {
            const Icon = getTraitIcon(trait.name);
            return (
              <div key={index} className="bg-white/10 p-6 rounded-lg">
                <div className="flex items-start space-x-4">
                  <Icon className="w-8 h-8 text-cyan-400 mt-1" />
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-white font-semibold">{trait.name}</h3>
                      <span className={`font-bold ${getConfidenceColor(trait.confidence)}`}>
                        {trait.confidence}%
                      </span>
                    </div>
                    <p className="text-white/70 text-sm mb-3">{trait.prediction}</p>
                    <div className="text-xs text-white/50">
                      Based on marker: {trait.marker}
                    </div>
                    
                    {/* Confidence bar */}
                    <div className="mt-3">
                      <div className="w-full bg-white/20 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full transition-all duration-500 ${
                            trait.confidence >= 80 ? 'bg-green-400' :
                            trait.confidence >= 60 ? 'bg-yellow-400' : 'bg-red-400'
                          }`}
                          style={{ width: `${trait.confidence}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Genetic Patterns */}
      <div className="glass-card p-8 rounded-xl">
        <h2 className="text-2xl font-semibold text-white mb-6 flex items-center space-x-2">
          <BarChart3 className="w-6 h-6 text-cyan-400" />
          <span>Genetic Patterns Detected</span>
        </h2>
        
        <div className="space-y-4">
          {results.patterns.map((pattern, index) => (
            <div key={index} className="bg-white/10 p-4 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-white font-medium">{pattern.sequence}</span>
                <span className="text-cyan-400 text-sm">Position: {pattern.position}</span>
              </div>
              <p className="text-white/60 text-sm">{pattern.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Analysis Details */}
      <div className="glass-card p-8 rounded-xl">
        <h2 className="text-2xl font-semibold text-white mb-6">Analysis Details</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-white font-medium mb-2">File Information</h4>
            <div className="space-y-2 text-white/70 text-sm">
              <p>Filename: {results.filename}</p>
              <p>Analysis Date: {results.analysisDate}</p>
              <p>Processing Time: {results.processingTime}</p>
            </div>
          </div>
          <div>
            <h4 className="text-white font-medium mb-2">Technical Details</h4>
            <div className="space-y-2 text-white/70 text-sm">
              <p>SNPs Analyzed: {results.snpsFound}</p>
              <p>Reference Genome: GRCh38</p>
              <p>Analysis Algorithm: ML-Enhanced Pattern Recognition</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultsSection;