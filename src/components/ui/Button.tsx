import React from 'react';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'gold';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  fullWidth?: boolean;
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  fullWidth = false,
  children,
  className = '',
  disabled,
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-medium tracking-wide transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed select-none';

  const variants = {
    primary: 'bg-charcoal-800 text-ivory-50 hover:bg-charcoal-900 focus:ring-charcoal-800 shadow-luxury hover:shadow-luxury-lg',
    secondary: 'bg-ivory-200 text-charcoal-800 hover:bg-ivory-300 focus:ring-ivory-300',
    outline: 'border border-charcoal-800 text-charcoal-800 hover:bg-charcoal-800 hover:text-ivory-50 focus:ring-charcoal-800',
    ghost: 'text-charcoal-700 hover:text-charcoal-900 hover:bg-ivory-200/60 focus:ring-champagne-400',
    gold: 'bg-champagne-400 text-ivory-50 hover:bg-champagne-500 focus:ring-champagne-400 shadow-champagne-glow',
  };

  const sizes = {
    sm: 'text-xs px-3.5 py-1.5 rounded-sm uppercase tracking-widest',
    md: 'text-xs md:text-sm px-6 py-2.5 rounded-sm uppercase tracking-widest font-semibold',
    lg: 'text-sm px-8 py-3.5 rounded-sm uppercase tracking-widest font-semibold',
  };

  return (
    <button
      className={`
        ${baseStyles}
        ${variants[variant]}
        ${sizes[size]}
        ${fullWidth ? 'w-full' : ''}
        ${className}
      `}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="flex items-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Processing...</span>
        </span>
      ) : (
        children
      )}
    </button>
  );
};
