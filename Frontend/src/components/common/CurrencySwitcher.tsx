import React from 'react';
import { useCurrency } from '@/contexts/CurrencyContext';

export const CurrencySwitcher: React.FC = () => {
  const { currency, toggleCurrency } = useCurrency();

  return (
    <button
      onClick={toggleCurrency}
      className="flex items-center px-3 py-1 bg-white/10 hover:bg-white/20 rounded-full transition-colors text-sm font-medium"
      title="Switch Currency"
    >
      <span className="mr-1">{currency === 'NPR' ? '🇳🇵' : '🇺🇸'}</span>
      <span>{currency}</span>
    </button>
  );
};
