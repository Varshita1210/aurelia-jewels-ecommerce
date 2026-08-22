import React from 'react';
import { Star } from 'lucide-react';

export interface RatingProps {
  value: number; // 0 to 5
  max?: number;
  showCount?: boolean;
  count?: number;
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
  onChange?: (rating: number) => void;
  className?: string;
}

export const Rating: React.FC<RatingProps> = ({
  value,
  max = 5,
  showCount = false,
  count,
  size = 'sm',
  interactive = false,
  onChange,
  className = '',
}) => {
  const sizeMap = {
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  };

  return (
    <div className={`flex items-center gap-1.5 ${className}`}>
      <div className="flex items-center gap-0.5">
        {Array.from({ length: max }).map((_, index) => {
          const starValue = index + 1;
          const isFilled = value >= starValue;
          const isHalf = value >= starValue - 0.5 && value < starValue;

          return (
            <button
              key={index}
              type="button"
              disabled={!interactive}
              onClick={() => interactive && onChange && onChange(starValue)}
              className={`${interactive ? 'cursor-pointer hover:scale-110 transition-transform' : 'cursor-default'} focus:outline-none`}
            >
              <Star
                className={`
                  ${sizeMap[size]}
                  ${isFilled || isHalf ? 'fill-champagne-400 text-champagne-400' : 'fill-ivory-300 text-ivory-300'}
                `}
              />
            </button>
          );
        })}
      </div>

      {showCount && count !== undefined && (
        <span className="text-xs text-charcoal-500 font-medium">({count})</span>
      )}
    </div>
  );
};
