import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { MOCK_COLLECTIONS } from '../../data/mockData';

export const FeaturedCollections: React.FC = () => {
  // Ensure we display all 4 requested collections
  const collections = MOCK_COLLECTIONS.slice(0, 4);

  return (
    <section className="bg-ivory-200/60 py-20 border-y border-ivory-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <span className="text-xs uppercase tracking-[0.25em] text-champagne-600 font-semibold block">
              Curated Capsule Edits
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal text-charcoal-900 mt-1">
              Featured Collections
            </h2>
          </div>
          <Link
            to="/collections"
            className="text-xs uppercase tracking-widest font-semibold text-charcoal-800 hover:text-champagne-600 flex items-center gap-1.5 transition-colors"
          >
            <span>Explore All Collections</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {collections.map((col) => (
            <Link
              key={col.id}
              to={`/shop?collection=${col.slug}`}
              className="group relative h-96 rounded-sm overflow-hidden shadow-luxury border border-ivory-300 flex flex-col justify-end p-6 bg-charcoal-900"
            >
              <img
                src={col.image}
                alt={col.name}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/90 via-charcoal-900/40 to-transparent" />
              
              <div className="relative z-10 space-y-2 text-ivory-50">
                <h3 className="font-serif text-xl font-semibold tracking-wide group-hover:text-champagne-300 transition-colors">
                  {col.name}
                </h3>
                <p className="text-xs text-ivory-200/90 line-clamp-2 font-light leading-relaxed">
                  {col.description}
                </p>
                <span className="inline-flex items-center text-xs font-semibold uppercase tracking-widest text-champagne-300 group-hover:text-champagne-200 pt-2 border-b border-champagne-400/40 w-fit">
                  Explore Collection &rarr;
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};
