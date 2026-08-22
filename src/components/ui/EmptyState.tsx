import React from 'react';
import { Button } from './Button';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionText?: string;
  onAction?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionText,
  onAction,
  className = '',
}) => {
  return (
    <div className={`flex flex-col items-center justify-center text-center p-8 sm:p-12 my-6 bg-ivory-50/50 rounded-sm border border-dashed border-ivory-300 ${className}`}>
      {icon && <div className="p-4 rounded-full bg-ivory-200 text-champagne-600 mb-4">{icon}</div>}
      <h3 className="font-serif text-2xl font-semibold text-charcoal-800 mb-2">{title}</h3>
      <p className="text-sm text-charcoal-500 max-w-md mb-6 leading-relaxed">{description}</p>
      {actionText && onAction && (
        <Button variant="primary" size="md" onClick={onAction}>
          {actionText}
        </Button>
      )}
    </div>
  );
};
