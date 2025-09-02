import React, { createContext, useContext, useState, useCallback } from 'react';
import { useWalletClient } from "wagmi";
import axios from "axios";
import { withPaymentInterceptor, decodeXPaymentResponse } from "x402-axios";

const PaymentContext = createContext();

export const PaymentProvider = ({ children }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const { data: walletClient, isError, isLoading } = useWalletClient();

  // Create a payment session with Stripe
  const createSession = useCallback(async (amount = "$0.001", creditAmount = 5) => {
    if (!walletClient || !walletClient.account) {
      throw new Error("Please connect your wallet");
    }
    if (isError) throw new Error("Wallet not connected");
    if (isLoading) throw new Error("Wallet is loading");
    
    setIsProcessing(true);
    setError(null);
    
    try {
      const baseClient = axios.create({
        baseURL: "https://payments.vistara.dev",
        headers: {
          "Content-Type": "application/json",
        },
      });
      
      const apiClient = withPaymentInterceptor(baseClient, walletClient);
      const response = await apiClient.post("/api/payment", { amount });
      const paymentResponse = response.config.headers["X-PAYMENT"];
      
      if (!paymentResponse) throw new Error("Payment response is absent");
      
      const decoded = decodeXPaymentResponse(paymentResponse);
      console.log(`Payment successful: ${JSON.stringify(decoded)}`);
      
      // Record the transaction
      const newTransaction = {
        id: decoded.id || `tx-${Date.now()}`,
        amount,
        creditAmount,
        timestamp: new Date().toISOString(),
        status: 'completed',
        wallet: walletClient.account.address
      };
      
      setTransactions(prev => [...prev, newTransaction]);
      
      return {
        success: true,
        transaction: newTransaction,
        credits: creditAmount
      };
    } catch (err) {
      console.error("Payment error:", err);
      setError(err.message || "Payment failed");
      return {
        success: false,
        error: err.message || "Payment failed"
      };
    } finally {
      setIsProcessing(false);
    }
  }, [walletClient, isError, isLoading]);

  // Get transaction history
  const getTransactionHistory = useCallback(() => {
    return transactions;
  }, [transactions]);

  // Clear payment error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const value = {
    createSession,
    getTransactionHistory,
    isProcessing,
    error,
    clearError,
    transactions
  };

  return (
    <PaymentContext.Provider value={value}>
      {children}
    </PaymentContext.Provider>
  );
};

export const usePaymentContext = () => {
  const context = useContext(PaymentContext);
  if (!context) {
    throw new Error('usePaymentContext must be used within a PaymentProvider');
  }
  return context;
};
