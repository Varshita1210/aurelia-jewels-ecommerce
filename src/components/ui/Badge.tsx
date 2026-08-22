import React from 'react';

export interface BadgeProps {
  variant?: 'new' | 'bestseller' | 'discount' | 'stock' | 'outOfStock' | 'info' | 'gold';
  children: React.ReactNode;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'info',
  children,
  className = '',
}) => {
  const styles = {
    new: 'bg-charcoal-800 text-ivory-50',
    bestseller: 'bg-champagne-400 text-ivory-50',
    discount: 'bg-rose-900 text-rose-100',
    stock: 'bg-emerald-800/10 text-emerald-800 border border-emerald-800/20',
    outOfStock: 'bg-stone-200 text-stone-600',
    info: 'bg-ivory-200 text-charcoal-700 border border-ivory-300',
    gold: 'bg-champagne-100 text-champagne-800 border border-champagne-300',
  };

  return (
    <span
      className={`
        inline-flex items-center px-2.5 py-0.5 text-[10px] uppercase tracking-widest font-semibold rounded-xs
        ${styles[variant]}
        ${className}
      `}
    >
      {children}
    </span>
  );
};
