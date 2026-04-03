import { useState } from '#app';

const currencySymbols: Record<string, string> = {
  usd: '$',
  rub: '₽',
  uah: '₴',
};

export const useCurrency = () => {
  const currency = useState<string>('selected-currency', () => 'usd');

  if (import.meta.client) {
    const saved = localStorage.getItem('selected_currency');
    if (saved) currency.value = saved;
  }

  const setCurrency = (val: string) => {
    currency.value = val;
    if (import.meta.client) {
      localStorage.setItem('selected_currency', val);
    }
  };

  const symbol = () => currencySymbols[currency.value] || '$';

  return { currency, setCurrency, symbol, currencySymbols };
};
