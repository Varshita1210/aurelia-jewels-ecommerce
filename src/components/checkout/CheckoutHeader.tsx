import React from 'react';
import { Link } from 'react-router-dom';
import { Lock, ShieldCheck } from 'lucide-react';

export const CheckoutHeader: React.FC = () => {
  return (
    <header className="bg-ivory-50 border-b border-ivory-300 py-4 shadow-xs sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex flex-col items-start group">
          <span className="font-serif text-xl sm:text-2xl font-semibold tracking-wider text-charcoal-900 group-hover:text-champagne-600 transition-colors">
            AURELIA JEWELS
          </span>
          <span className="text-[9px] uppercase tracking-[0.25em] text-champagne-600 font-medium">
            Fine Jewelry
          </span>
        </Link>

        {/* Secure Checkout Trust Badge */}
        <div className="flex items-center gap-2 text-xs text-charcoal-700 bg-champagne-100/80 border border-champagne-300 px-3 py-1.5 rounded-full">
          <Lock className="w-3.5 h-3.5 text-champagne-700" />
          <span className="font-semibold text-champagne-900 hidden sm:inline">100% Encrypted & Insured Checkout</span>
          <span className="font-semibold text-champagne-900 sm:hidden">Secure Checkout</span>
        </div>
      </div>
    </header>
  );
};
