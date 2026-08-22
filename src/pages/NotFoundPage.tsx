import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';

export const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4 space-y-6">
      <span className="text-xs uppercase tracking-[0.3em] text-champagne-600 font-semibold">
        404 Page Not Found
      </span>
      <h1 className="font-serif text-4xl sm:text-6xl font-light text-charcoal-900">
        This Piece is Unavailable
      </h1>
      <p className="text-sm text-charcoal-500 max-w-md mx-auto leading-relaxed">
        The page or jewel you are looking for may have been moved or is no longer in our vault.
      </p>
      <Button variant="primary" size="lg" onClick={() => navigate('/')}>
        Return to Storefront
      </Button>
    </div>
  );
};
