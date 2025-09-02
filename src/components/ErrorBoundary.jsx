import React, { Component } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { logError } from '../utils/errorHandling';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { 
      hasError: false,
      error: null,
      errorInfo: null
    };
  }

  static getDerivedStateFromError(error) {
    // Update state so the next render will show the fallback UI
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    // Log the error to an error reporting service
    logError(error, { 
      componentStack: errorInfo.componentStack,
      component: this.props.componentName || 'Unknown'
    });
    this.setState({ errorInfo });
  }

  handleReset = () => {
    this.setState({ 
      hasError: false,
      error: null,
      errorInfo: null
    });
  }

  handleReload = () => {
    window.location.reload();
  }

  render() {
    if (this.state.hasError) {
      // Render fallback UI
      return (
        <div className="glass-card p-8 rounded-xl text-center max-w-2xl mx-auto my-8">
          <AlertTriangle className="w-16 h-16 text-red-400 mx-auto mb-6" />
          <h2 className="text-2xl font-bold text-white mb-4">Something went wrong</h2>
          <p className="text-white/70 mb-6">
            We're sorry, but an error occurred while rendering this component.
          </p>
          
          {this.props.showErrorDetails && this.state.error && (
            <div className="bg-white/10 p-4 rounded-lg text-left mb-6 overflow-auto max-h-60">
              <p className="text-red-300 font-mono text-sm mb-2">
                {this.state.error.toString()}
              </p>
              {this.state.errorInfo && (
                <details className="text-white/60 font-mono text-xs">
                  <summary className="cursor-pointer text-white/80 mb-2">Component Stack</summary>
                  <pre>{this.state.errorInfo.componentStack}</pre>
                </details>
              )}
            </div>
          )}
          
          <div className="flex space-x-4 justify-center">
            <button
              onClick={this.handleReset}
              className="flex items-center space-x-2 bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-lg transition-all"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Try Again</span>
            </button>
            <button
              onClick={this.handleReload}
              className="flex items-center space-x-2 bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 text-white px-6 py-3 rounded-lg transition-all"
            >
              <span>Reload Page</span>
            </button>
          </div>
        </div>
      );
    }

    // If there's no error, render children normally
    return this.props.children;
  }
}

export default ErrorBoundary;

