import React, { useState } from 'react';
import { ShoppingCart, CreditCard, AlertCircle, Check, Coins } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { usePaymentContext } from '../hooks/usePaymentContext';

const CreditPurchase = ({ onClose }) => {
  const [selectedPlan, setSelectedPlan] = useState('basic');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  
  const { addCredits } = useAuth();
  const { createSession, isProcessing: isPaymentProcessing } = usePaymentContext();

  const creditPlans = [
    { id: 'basic', name: 'Basic', credits: 5, price: '$0.001', description: 'Perfect for casual exploration' },
    { id: 'standard', name: 'Standard', credits: 15, price: '$0.003', description: 'Great for regular analysis' },
    { id: 'premium', name: 'Premium', credits: 50, price: '$0.009', description: 'Ideal for serious researchers' }
  ];

  const handlePurchase = async () => {
    setError('');
    setIsProcessing(true);
    
    try {
      const plan = creditPlans.find(p => p.id === selectedPlan);
      if (!plan) throw new Error('Invalid plan selected');
      
      const result = await createSession(plan.price, plan.credits);
      
      if (result.success) {
        await addCredits(plan.credits);
        setSuccess(true);
        setTimeout(() => {
          onClose();
        }, 2000);
      } else {
        throw new Error(result.error || 'Payment failed');
      }
    } catch (err) {
      console.error('Purchase error:', err);
      setError(err.message || 'Failed to process payment');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl glass-card p-8 rounded-xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors"
          aria-label="Close"
        >
          <AlertCircle className="w-6 h-6" />
        </button>

        <div className="text-center mb-8">
          <ShoppingCart className="w-16 h-16 text-purple-400 mx-auto mb-4" />
          <h2 className="text-3xl font-bold text-white">Purchase Analysis Credits</h2>
          <p className="text-white/70 mt-2">
            Unlock more genetic insights with additional analysis credits
          </p>
        </div>

        {error && (
          <div className="bg-red-500/20 border border-red-500/30 p-4 rounded-lg flex items-center space-x-3 mb-6">
            <AlertCircle className="w-5 h-5 text-red-400" />
            <span className="text-red-200">{error}</span>
          </div>
        )}

        {success && (
          <div className="bg-green-500/20 border border-green-500/30 p-4 rounded-lg flex items-center space-x-3 mb-6">
            <Check className="w-5 h-5 text-green-400" />
            <span className="text-green-200">
              Purchase successful! {creditPlans.find(p => p.id === selectedPlan)?.credits} credits have been added to your account.
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {creditPlans.map((plan) => (
            <div
              key={plan.id}
              className={`bg-white/10 p-6 rounded-xl border-2 transition-all cursor-pointer ${
                selectedPlan === plan.id
                  ? 'border-cyan-500 bg-white/15'
                  : 'border-transparent hover:bg-white/15'
              }`}
              onClick={() => setSelectedPlan(plan.id)}
            >
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-xl font-semibold text-white">{plan.name}</h3>
                <div className="flex items-center justify-center w-6 h-6 rounded-full border-2 border-cyan-500">
                  {selectedPlan === plan.id && (
                    <div className="w-3 h-3 rounded-full bg-cyan-500"></div>
                  )}
                </div>
              </div>
              <div className="flex items-baseline mb-2">
                <span className="text-3xl font-bold text-white">{plan.credits}</span>
                <span className="ml-1 text-white/70">credits</span>
              </div>
              <div className="text-xl font-semibold text-cyan-400 mb-3">{plan.price}</div>
              <p className="text-white/70 text-sm">{plan.description}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4">
          <button
            onClick={onClose}
            className="flex-1 py-3 px-6 bg-white/10 hover:bg-white/20 text-white rounded-lg font-semibold transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handlePurchase}
            disabled={isProcessing || isPaymentProcessing || success}
            className="flex-1 flex items-center justify-center space-x-2 bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 text-white py-3 px-6 rounded-lg font-semibold transition-all disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isProcessing || isPaymentProcessing ? (
              <span className="animate-pulse">Processing...</span>
            ) : (
              <>
                <CreditCard className="w-5 h-5" />
                <span>Purchase Credits</span>
              </>
            )}
          </button>
        </div>

        <div className="mt-6 text-center">
          <p className="text-white/50 text-sm flex items-center justify-center">
            <Coins className="w-4 h-4 mr-1" />
            Secure payment processing via blockchain
          </p>
        </div>
      </div>
    </div>
  );
};

export default CreditPurchase;

