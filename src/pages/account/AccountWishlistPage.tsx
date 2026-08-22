import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useWishlistStore } from '../../store/useWishlistStore';
import { ProductCard } from '../../components/product/ProductCard';
import { EmptyState } from '../../components/ui/EmptyState';

export const AccountWishlistPage: React.FC = () => {
  const navigate = useNavigate();
  const { items } = useWishlistStore();

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="border-b border-ivory-300 pb-4">
        <h2 className="font-serif text-3xl font-normal text-charcoal-900">Your Saved Wishlist ({items.length})</h2>
        <p className="text-xs text-charcoal-500 font-light mt-1">
          Items saved here are synced across your account, navbar, and browsing sessions.
        </p>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<Heart className="w-8 h-8 text-champagne-600" />}
          title="Your wishlist is empty"
          description="Browse our catalog and click the heart icon on any jewelry piece to save it to your personal vault."
          actionText="Explore Fine Jewelry Catalog"
          onAction={() => navigate('/shop')}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <ProductCard key={item.id} product={item.product} />
          ))}
        </div>
      )}
    </div>
  );
};
