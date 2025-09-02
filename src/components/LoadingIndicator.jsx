import React from 'react';
import { Loader } from 'lucide-react';

const LoadingIndicator = ({ 
  size = 'medium', 
  message = 'Loading...', 
  fullScreen = false,
  transparent = false,
  showMessage = true
}) => {
  // Size classes
  const sizeClasses = {
    small: 'w-4 h-4',
    medium: 'w-8 h-8',
    large: 'w-16 h-16'
  };

  // Container classes
  const containerClasses = fullScreen 
    ? 'fixed inset-0 flex items-center justify-center z-50' 
    : 'flex items-center justify-center py-8';

  // Background classes
  const bgClasses = transparent 
    ? 'bg-transparent' 
    : fullScreen ? 'bg-black/50 backdrop-blur-sm' : '';

  return (
    <div className={`${containerClasses} ${bgClasses}`}>
      <div className="text-center">
        <Loader 
          className={`${sizeClasses[size]} text-cyan-400 mx-auto animate-spin`} 
        />
        {showMessage && (
          <p className="mt-4 text-white/70">
            {message}
          </p>
        )}
      </div>
    </div>
  );
};

// Specialized loading indicators
export const FullScreenLoader = (props) => (
  <LoadingIndicator fullScreen={true} size="large" {...props} />
);

export const InlineLoader = (props) => (
  <LoadingIndicator size="small" transparent={true} showMessage={false} {...props} />
);

export const SectionLoader = (props) => (
  <LoadingIndicator size="medium" transparent={true} {...props} />
);

export const ProgressLoader = ({ progress, message = 'Processing...' }) => (
  <div className="text-center space-y-4">
    <Loader className="w-12 h-12 text-cyan-400 mx-auto animate-spin" />
    <p className="text-white/70">{message}</p>
    
    <div className="w-full bg-white/20 rounded-full h-3 max-w-md mx-auto">
      <div 
        className="bg-gradient-to-r from-cyan-500 to-purple-500 h-3 rounded-full transition-all duration-500"
        style={{ width: `${progress}%` }}
      />
    </div>
    <p className="text-white/60">{progress}% complete</p>
  </div>
);

export const ButtonLoader = ({ children, loading, ...props }) => (
  <button
    disabled={loading}
    className="flex items-center justify-center space-x-2 bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 disabled:from-gray-500 disabled:to-gray-600 disabled:cursor-not-allowed text-white py-3 px-6 rounded-lg font-semibold transition-all"
    {...props}
  >
    {loading ? (
      <>
        <Loader className="w-4 h-4 animate-spin" />
        <span>Loading...</span>
      </>
    ) : (
      children
    )}
  </button>
);

export default LoadingIndicator;

