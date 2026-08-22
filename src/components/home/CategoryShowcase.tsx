import React from 'react';
import { Link } from 'react-router-dom';
import { MOCK_CATEGORIES } from '../../data/mockData';

export const CategoryShowcase: React.FC = () => {
  const showcaseCategories = MOCK_CATEGORIES.slice(0, 4);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center max-w-xl mx-auto mb-12 space-y-2">
        <span className="text-xs uppercase tracking-[0.25em] text-champagne-600 font-semibold block">
          Curated Fine Jewelry
        </span>
        <h2 className="font-serif text-3xl sm:text-4xl font-normal text-charcoal-900">
          Shop by Category
        </h2>
        <div className="w-12 h-0.5 bg-champagne-400 mx-auto mt-3" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {showcaseCategories.map((cat) => (
          <Link
            key={cat.id}
            to={`/shop?category=${cat.slug}`}
            className="group relative h-80 rounded-sm overflow-hidden border border-ivory-300 shadow-luxury flex flex-col justify-end p-6 bg-charcoal-900"
          >
            <img
              src={cat.image}
              alt={cat.name}
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-85"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/90 via-charcoal-900/30 to-transparent" />
            
            <div className="relative z-10 space-y-1 text-ivory-50">
              <h3 className="font-serif text-2xl font-medium tracking-wide group-hover:text-champagne-300 transition-colors">
                {cat.name}
              </h3>
              <p className="text-xs text-ivory-200/80 font-light line-clamp-1">
                {cat.description}
              </p>
              <span className="inline-block text-[11px] font-semibold uppercase tracking-widest text-champagne-400 group-hover:text-champagne-300 pt-2">
                Browse {cat.name} &rarr;
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};
