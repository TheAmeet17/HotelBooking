import React, { createContext, useContext, useState, useEffect } from 'react';

type Currency = 'NPR' | 'USD';

interface CurrencyContextType {
  currency: Currency;
  toggleCurrency: () => void;
  formatPrice: (amount: number) => string;
  convertPrice: (amount: number) => number;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

// Fixed exchange rate for demonstration: 1 USD = 135 NPR
const EXCHANGE_RATE = 135;

export const CurrencyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currency, setCurrency] = useState<Currency>(() => {
    const saved = localStorage.getItem('currency');
    return (saved as Currency) || 'NPR';
  });

  useEffect(() => {
    localStorage.setItem('currency', currency);
  }, [currency]);

  const toggleCurrency = () => {
    setCurrency(prev => prev === 'NPR' ? 'USD' : 'NPR');
  };

  const convertPrice = (amountInNpr: number): number => {
    if (currency === 'NPR') return amountInNpr;
    return amountInNpr / EXCHANGE_RATE;
  };

  const formatPrice = (amountInNpr: number): string => {
    const convertedAmount = convertPrice(amountInNpr);
    
    return new Intl.NumberFormat(currency === 'NPR' ? 'ne-NP' : 'en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    }).format(convertedAmount);
  };

  return (
    <CurrencyContext.Provider value={{ currency, toggleCurrency, formatPrice, convertPrice }}>
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => {
  const context = useContext(CurrencyContext);
  if (context === undefined) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
};
