import React from 'react';
import { Outlet } from 'react-router-dom';
import { CheckoutHeader } from '../components/checkout/CheckoutHeader';
import { ShieldCheck, Truck, RotateCcw } from 'lucide-react';

export const CheckoutLayout: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-ivory-100 font-sans text-charcoal-900 selection:bg-champagne-200 selection:text-charcoal-900">
      <CheckoutHeader />
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="bg-ivory-200 border-t border-ivory-300 py-6 text-center text-xs text-charcoal-500 space-y-2">
        <div className="flex items-center justify-center gap-6 text-charcoal-600 font-medium">
          <span className="flex items-center gap-1"><Truck className="w-3.5 h-3.5 text-champagne-600" /> Insured Delivery</span>
          <span className="flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-champagne-600" /> Lifetime Warranty</span>
          <span className="flex items-center gap-1"><RotateCcw className="w-3.5 h-3.5 text-champagne-600" /> 30-Day Returns</span>
        </div>
        <p>&copy; {new Date().getFullYear()} Aurelia Jewels Inc. All rights reserved. "Timeless pieces. Made to be remembered."</p>
      </footer>
    </div>
  );
};
