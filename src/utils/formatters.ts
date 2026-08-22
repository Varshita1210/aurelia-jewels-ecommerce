/**
 * Formats monetary amounts into clean currency format.
 * Supports USD ($) and INR (₹) seamlessly.
 */
export const formatCurrency = (amount: number, currency: 'USD' | 'INR' = 'USD'): string => {
  if (currency === 'INR') {
    const inrAmount = amount * 83;
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(inrAmount);
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
};

export const formatINR = (usdAmount: number): string => {
  const inrAmount = Math.round(usdAmount * 83);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(inrAmount);
};

export const formatPriceDisplay = (usdAmount: number): { inr: string; usd: string } => {
  return {
    inr: formatINR(usdAmount),
    usd: formatCurrency(usdAmount, 'USD'),
  };
};

