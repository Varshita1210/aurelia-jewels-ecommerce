import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Eye } from 'lucide-react';
import { Product } from '../../types';
import { Badge } from '../ui/Badge';
import { Rating } from '../ui/Rating';
import { useCartStore } from '../../store/useCartStore';
import { useWishlistStore } from '../../store/useWishlistStore';

export interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addItem } = useCartStore();
  const { toggleWishlist, isInWishlist } = useWishlistStore();
  const isLiked = isInWishlist(product.id);

  const primaryImage = product.images[0]?.url || 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&q=80&w=800';
  const secondaryImage = product.images[1]?.url || primaryImage;

  return (
    <div className="group relative flex flex-col bg-ivory-50 rounded-sm border border-ivory-200 hover:border-champagne-300 shadow-xs hover:shadow-luxury transition-all duration-300 overflow-hidden">
      {/* Image Container & Quick Actions Overlay */}
      <div className="relative aspect-square overflow-hidden bg-ivory-200">
        {/* Badges Overlay */}
        <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5 items-start">
          {product.isNew && <Badge variant="new">New</Badge>}
          {product.isBestseller && <Badge variant="bestseller">Bestseller</Badge>}
          {product.discountPercentage && (
            <Badge variant="discount">-{product.discountPercentage}%</Badge>
          )}
          {product.stock <= 3 && product.stock > 0 && (
            <Badge variant="stock">Only {product.stock} left</Badge>
          )}
          {product.stock === 0 && (
            <Badge variant="outOfStock">Sold Out</Badge>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(product);
          }}
          className={`
            absolute top-3 right-3 z-10 p-2 rounded-full backdrop-blur-md transition-all duration-200
            ${isLiked
              ? 'bg-rose-50 text-rose-600 shadow-sm'
              : 'bg-ivory-50/80 text-charcoal-600 hover:text-rose-600 hover:bg-ivory-50'}
          `}
          aria-label="Add to wishlist"
        >
          <Heart className={`w-4 h-4 ${isLiked ? 'fill-rose-600' : ''}`} />
        </button>

        {/* Product Images (Primary & Hover Secondary) */}
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          <img
            src={primaryImage}
            alt={product.name}
            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
          />
          {secondaryImage !== primaryImage && (
            <img
              src={secondaryImage}
              alt={`${product.name} detail view`}
              className="absolute inset-0 w-full h-full object-cover object-center opacity-0 group-hover:opacity-100 transition-opacity duration-700 ease-out"
            />
          )}
        </Link>

        {/* Quick Add To Cart Bar */}
        <div className="absolute bottom-0 inset-x-0 p-3 bg-ivory-100/90 backdrop-blur-xs border-t border-ivory-300 flex gap-2 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out">
          <button
            onClick={() => addItem(product, 1)}
            disabled={product.stock <= 0}
            className="flex-1 bg-charcoal-800 hover:bg-charcoal-900 text-ivory-50 text-xs font-semibold uppercase tracking-wider py-2 px-3 rounded-xs flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{product.stock > 0 ? 'Quick Add' : 'Sold Out'}</span>
          </button>

          <Link
            to={`/product/${product.slug}`}
            className="p-2 bg-ivory-200 hover:bg-ivory-300 text-charcoal-800 rounded-xs flex items-center justify-center transition-colors"
            title="View Details"
          >
            <Eye className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Content Details */}
      <div className="p-4 flex flex-col flex-1 justify-between gap-2">
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-widest text-champagne-600 block mb-1">
            {product.categoryName}
          </span>
          <Link
            to={`/product/${product.slug}`}
            className="font-serif font-semibold text-charcoal-900 text-base hover:text-champagne-600 transition-colors line-clamp-1"
          >
            {product.name}
          </Link>
          <p className="text-xs text-charcoal-500 mt-1 line-clamp-1">{product.shortDescription}</p>
        </div>

        <div className="pt-2 border-t border-ivory-200 flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-lg font-bold text-charcoal-900">
              ${product.price.toLocaleString()}
            </span>
            {product.compareAtPrice && (
              <span className="text-xs text-charcoal-400 line-through">
                ${product.compareAtPrice.toLocaleString()}
              </span>
            )}
          </div>

          <Rating value={product.rating} showCount count={product.reviewCount} size="sm" />
        </div>
      </div>
    </div>
  );
};
