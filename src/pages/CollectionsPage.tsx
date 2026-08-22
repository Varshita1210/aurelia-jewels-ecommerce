import React from 'react';
import { Link } from 'react-router-dom';
import { MOCK_COLLECTIONS } from '../data/mockData';

export const CollectionsPage: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center max-w-xl mx-auto space-y-3">
        <span className="text-xs uppercase tracking-[0.3em] text-champagne-600 font-semibold">
          Curated Edits
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl font-light text-charcoal-900">
          Exclusive Collections
        </h1>
        <p className="text-xs sm:text-sm text-charcoal-500 max-w-md mx-auto leading-relaxed">
          Theme-inspired capsule edits crafted for life's most cherished milestones.
        </p>
      </div>

      <div className="space-y-12">
        {MOCK_COLLECTIONS.map((col, index) => (
          <div
            key={col.id}
            className={`
              grid grid-cols-1 lg:grid-cols-2 gap-8 items-center rounded-sm bg-ivory-50 border border-ivory-300 p-6 lg:p-8
              ${index % 2 === 1 ? 'lg:flex-row-reverse' : ''}
            `}
          >
            <div className="aspect-[4/3] rounded-sm overflow-hidden bg-ivory-200">
              <img
                src={col.image}
                alt={col.name}
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
              />
            </div>

            <div className="space-y-4 lg:p-4">
              <span className="text-xs uppercase tracking-widest text-champagne-600 font-semibold">
                Collection Edit #{index + 1}
              </span>
              <h2 className="font-serif text-3xl font-semibold text-charcoal-900">
                {col.name}
              </h2>
              <p className="text-sm text-charcoal-600 font-light leading-relaxed">
                {col.description}
              </p>
              <Link
                to={`/shop?collection=${col.slug}`}
                className="inline-flex items-center text-xs uppercase tracking-widest font-semibold text-charcoal-900 hover:text-champagne-600 pt-2 border-b border-charcoal-900 hover:border-champagne-600 transition-colors"
              >
                Shop {col.name} Collection &rarr;
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
