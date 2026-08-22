import React from 'react';
import { Gem, ShieldCheck, Heart } from 'lucide-react';

export const CraftsmanshipSection: React.FC = () => {
  const pillars = [
    {
      icon: Gem,
      title: 'Thoughtfully Crafted',
      description: 'Meticulously hand-carved settings and micro-pavé placements inspected under 40x magnification for flawless execution.',
    },
    {
      icon: ShieldCheck,
      title: 'Timeless Materials',
      description: 'Hand-selected VVS clarity diamonds and hallmarked 18K solid gold sourced strictly from certified conflict-free partners.',
    },
    {
      icon: Heart,
      title: 'Designed to Last',
      description: 'Built to withstand daily wear while maintaining heirloom brilliance for generations to come.',
    },
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center max-w-xl mx-auto mb-12 space-y-2">
        <span className="text-xs uppercase tracking-[0.25em] text-champagne-600 font-semibold block">
          Uncompromising Quality
        </span>
        <h2 className="font-serif text-3xl sm:text-4xl font-normal text-charcoal-900">
          Artisanal Pillars
        </h2>
        <div className="w-12 h-0.5 bg-champagne-400 mx-auto mt-3" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {pillars.map((pillar, index) => {
          const Icon = pillar.icon;
          return (
            <div
              key={index}
              className="p-8 rounded-sm bg-ivory-50 border border-ivory-200 shadow-xs hover:border-champagne-400 hover:shadow-luxury transition-all duration-300 flex flex-col items-center text-center space-y-4"
            >
              <div className="p-3.5 bg-ivory-200 rounded-full text-champagne-600 border border-champagne-300/40">
                <Icon className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-medium text-charcoal-900">
                {pillar.title}
              </h3>
              <p className="text-xs text-charcoal-600 font-light leading-relaxed max-w-xs">
                {pillar.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
};
