import React, { createContext, useContext } from 'react';

const PaymentContext = createContext();

export const PaymentProvider = ({ children }) => {
  return (
    <PaymentContext.Provider value={{}}>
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