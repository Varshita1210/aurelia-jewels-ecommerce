import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { ProductCard } from '../product/ProductCard';
import { Button } from '../ui/Button';
import { MOCK_PRODUCTS } from '../../data/mockData';

export const NewArrivalsSection: React.FC = () => {
  const navigate = useNavigate();
  const newArrivals = MOCK_PRODUCTS.slice(0, 4);

  return (
    <section className="bg-ivory-50 py-16 border-y border-ivory-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-champagne-600 mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span className="text-xs uppercase tracking-[0.25em] font-semibold">
                Fresh From the Vault
              </span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal text-charcoal-900">
              New Arrivals
            </h2>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/shop?filter=new')}
            className="w-fit"
          >
            <span>View All New Arrivals</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
};
