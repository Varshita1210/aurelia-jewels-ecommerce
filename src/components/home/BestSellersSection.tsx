import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { ProductCard } from '../product/ProductCard';
import { MOCK_PRODUCTS } from '../../data/mockData';

export const BestSellersSection: React.FC = () => {
  const bestSellers = MOCK_PRODUCTS.filter((p) => p.isBestseller).slice(0, 4);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
        <div>
          <span className="text-xs uppercase tracking-[0.25em] text-champagne-600 font-semibold block">
            Most Loved Jewelry
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-normal text-charcoal-900 mt-1">
            Best Sellers
          </h2>
        </div>
        <Link
          to="/shop?filter=bestsellers"
          className="text-xs uppercase tracking-widest font-semibold text-charcoal-800 hover:text-champagne-600 flex items-center gap-1.5 transition-colors"
        >
          <span>Shop All Bestsellers</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {bestSellers.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
};
