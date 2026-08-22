import React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, leftIcon, rightIcon, className = '', id, ...props }, ref) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="w-full flex flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="text-xs font-semibold uppercase tracking-wider text-charcoal-700">
            {label}
          </label>
        )}
        
        <div className="relative flex items-center">
          {leftIcon && (
            <div className="absolute left-3.5 text-charcoal-400 pointer-events-none flex items-center">
              {leftIcon}
            </div>
          )}
          
          <input
            id={inputId}
            ref={ref}
            className={`
              w-full bg-ivory-50 border text-charcoal-800 text-sm px-4 py-2.5 rounded-sm
              transition-all duration-200 placeholder:text-charcoal-300
              focus:outline-none focus:border-champagne-400 focus:ring-1 focus:ring-champagne-400
              ${leftIcon ? 'pl-10' : ''}
              ${rightIcon ? 'pr-10' : ''}
              ${error ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500' : 'border-ivory-300'}
              ${className}
            `}
            {...props}
          />
          
          {rightIcon && (
            <div className="absolute right-3.5 text-charcoal-400 flex items-center">
              {rightIcon}
            </div>
          )}
        </div>

        {error && <span className="text-xs text-rose-600 font-medium">{error}</span>}
        {helperText && !error && <span className="text-xs text-charcoal-500">{helperText}</span>}
      </div>
    );
  }
);

Input.displayName = 'Input';
