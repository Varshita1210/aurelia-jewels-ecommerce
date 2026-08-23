import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '../ui/Button';
import { contentService, HomeContentData } from '../../services/contentService';

export const HeroSection: React.FC = () => {
  const navigate = useNavigate();
  const [heroData, setHeroData] = useState<HomeContentData['hero']>({
    heading: 'Jewelry that becomes part of your story.',
    subheading: 'Discover timeless pieces designed to celebrate the moments that matter.',
    ctaText: 'Shop Collection',
    ctaUrl: '/shop',
    desktopImage: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&q=80&w=2000',
    mobileImage: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&q=80&w=2000',
  });

  useEffect(() => {
    contentService.getPublicHomeContent().then((res) => {
      if (res?.hero) {
        setHeroData(res.hero);
      }
    });
  }, []);

  return (
    <section className="relative min-h-[85vh] flex items-center bg-charcoal-900 text-ivory-50 overflow-hidden">
      {/* Editorial Luxury Image Background with Gradient Overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src={heroData?.desktopImage || "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&q=80&w=2000"}
          alt="Aurelia Jewels Fine Jewelry"
          className="w-full h-full object-cover object-center opacity-45 scale-105 animate-fade-in"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-charcoal-900/90 via-charcoal-900/60 to-transparent" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 w-full">
        <div className="max-w-2xl space-y-6">
          {/* Subtle Tagline Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-champagne-400/20 border border-champagne-400/40 rounded-full text-champagne-300 text-xs font-semibold uppercase tracking-widest animate-slide-up">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Fine Jewelry Collection &bull; 2026</span>
          </div>

          {/* Headline */}
          <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-light tracking-wide leading-[1.1] text-ivory-50">
            {heroData?.heading || 'Jewelry that becomes part of your story.'}
          </h1>

          {/* Supporting Text */}
          <p className="text-base sm:text-lg text-ivory-200/90 font-light max-w-lg leading-relaxed">
            {heroData?.subheading}
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-wrap items-center gap-4 pt-4">
            <Button
              variant="gold"
              size="lg"
              onClick={() => navigate(heroData?.ctaUrl || '/shop')}
              className="group"
            >
              <span>{heroData?.ctaText || 'Shop Collection'}</span>
              <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>

            <Button
              variant="outline"
              size="lg"
              onClick={() => navigate('/shop?filter=new')}
              className="border-ivory-300 text-ivory-100 hover:bg-ivory-100 hover:text-charcoal-900 transition-colors"
            >
              Explore New Arrivals
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};
