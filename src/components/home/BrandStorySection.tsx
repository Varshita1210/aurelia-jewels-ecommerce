import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../ui/Button';

export const BrandStorySection: React.FC = () => {
  const navigate = useNavigate();

  return (
    <section className="bg-ivory-200/50 py-20 border-y border-ivory-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left Column: Story Copy */}
          <div className="space-y-6 lg:pr-6">
            <span className="text-xs uppercase tracking-[0.25em] text-champagne-600 font-semibold block">
              Our Heritage & Philosophy
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-light text-charcoal-900 leading-tight">
              More than an accessory. <br />
              <span className="italic font-normal text-champagne-600">A piece of your story.</span>
            </h2>
            <p className="text-base sm:text-lg font-serif italic text-charcoal-800 leading-relaxed">
              "Aurelia Jewels is built around the belief that jewelry is more than an accessory. Every piece is designed to become part of the moments, memories, and stories that stay with you."
            </p>
            <p className="text-xs sm:text-sm text-charcoal-600 font-light leading-relaxed">
              Handcrafted in limited editions using hallmarked 18K gold and conflict-free diamonds, our master goldsmiths pour decades of artisanal mastery into every setting.
            </p>
            <div className="pt-2">
              <Button
                variant="primary"
                size="lg"
                onClick={() => navigate('/about')}
              >
                Discover Our Story
              </Button>
            </div>
          </div>

          {/* Right Column: Editorial Image */}
          <div className="relative aspect-[4/5] rounded-sm overflow-hidden border border-ivory-300 shadow-luxury bg-ivory-300">
            <img
              src="https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&q=80&w=1200"
              alt="Aurelia Jewels Artisan Handcrafting Jewelry"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
};
