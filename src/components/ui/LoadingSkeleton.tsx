import React from 'react';

export interface SkeletonProps {
  className?: string;
  variant?: 'rectangular' | 'circular' | 'text';
}

export const LoadingSkeleton: React.FC<SkeletonProps> = ({
  className = '',
  variant = 'rectangular',
}) => {
  const variantMap = {
    rectangular: 'rounded-sm',
    circular: 'rounded-full',
    text: 'rounded-xs h-4 w-3/4',
  };

  return (
    <div
      className={`
        bg-gradient-to-r from-ivory-200 via-ivory-300 to-ivory-200
        bg-[length:200%_100%] animate-shimmer
        ${variantMap[variant]}
        ${className}
      `}
    />
  );
};

export const ProductCardSkeleton: React.FC = () => {
  return (
    <div className="flex flex-col gap-3">
      <LoadingSkeleton className="w-full aspect-square rounded-sm" />
      <LoadingSkeleton variant="text" className="w-2/3 h-3.5" />
      <LoadingSkeleton variant="text" className="w-1/3 h-3" />
      <LoadingSkeleton variant="text" className="w-1/2 h-4" />
    </div>
  );
};

export const ProductGridSkeleton: React.FC<{ count?: number }> = ({ count = 8 }) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, index) => (
        <ProductCardSkeleton key={index} />
      ))}
    </div>
  );
};
