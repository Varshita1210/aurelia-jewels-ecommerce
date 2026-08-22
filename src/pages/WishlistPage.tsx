import React from 'react';
import { Heart } from 'lucide-react';
import { useWishlistStore } from '../store/useWishlistStore';
import { ProductCard } from '../components/product/ProductCard';
import { EmptyState } from '../components/ui/EmptyState';
import { useNavigate } from 'react-router-dom';

export const WishlistPage: React.FC = () => {
  const navigate = useNavigate();
  const { items } = useWishlistStore();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="text-center space-y-2 border-b border-ivory-300 pb-6">
        <span className="text-xs uppercase tracking-[0.25em] text-champagne-600 font-semibold">
          Saved Favorites
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-light text-charcoal-900">
          Your Wishlist ({items.length})
        </h1>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<Heart className="w-8 h-8 text-champagne-600" />}
          title="Your wishlist is empty"
          description="Click the heart icon on any jewelry piece to save it for later review."
          actionText="Explore Collections"
          onAction={() => navigate('/shop')}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {items.map((item) => (
            <ProductCard key={item.id} product={item.product} />
          ))}
        </div>
      )}
    </div>
  );
};
