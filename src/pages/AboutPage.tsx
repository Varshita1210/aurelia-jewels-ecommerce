import React from 'react';

export const AboutPage: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
      <div className="text-center space-y-4">
        <span className="text-xs uppercase tracking-[0.3em] text-champagne-600 font-semibold">
          Our Heritage
        </span>
        <h1 className="font-serif text-4xl sm:text-6xl font-light text-charcoal-900">
          Timeless pieces. <br />
          <span className="italic text-champagne-600">Made to be remembered.</span>
        </h1>
      </div>

      <div className="aspect-[21/9] rounded-sm overflow-hidden bg-ivory-200 border border-ivory-300 shadow-luxury">
        <img
          src="https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=1600"
          alt="Aurelia Jewels Fine Goldsmith Atelier"
          className="w-full h-full object-cover"
        />
      </div>

      <div className="prose prose-stone max-w-none space-y-6 text-charcoal-700 font-light leading-relaxed text-base">
        <p className="font-serif text-2xl text-charcoal-900 font-normal italic">
          Founded on the philosophy that fine jewelry should be personal, enduring, and ethically created, Aurelia Jewels transforms precious metals and gemstones into modern heirlooms.
        </p>
        <p>
          Every piece in our catalog is crafted in limited runs by master artisans. From selecting VVS clarity lab-grown and conflict-free natural diamonds to hand-finishing 18K solid gold bands, we combine traditional goldsmithing techniques with modern precision.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 py-8 border-y border-ivory-300">
          <div>
            <h3 className="font-serif text-xl font-semibold text-charcoal-900 mb-2">100% Conflict-Free</h3>
            <p className="text-xs text-charcoal-500">Ethically sourced diamonds compliant with the Kimberley Process.</p>
          </div>
          <div>
            <h3 className="font-serif text-xl font-semibold text-charcoal-900 mb-2">Recycled 18K Gold</h3>
            <p className="text-xs text-charcoal-500">Sustainably refined precious gold to reduce environmental impact.</p>
          </div>
          <div>
            <h3 className="font-serif text-xl font-semibold text-charcoal-900 mb-2">Master Hand Carving</h3>
            <p className="text-xs text-charcoal-500">Custom carved settings inspected under 40x magnification.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
