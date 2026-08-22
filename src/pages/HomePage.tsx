import React from 'react';
import { HeroSection } from '../components/home/HeroSection';
import { CategoryShowcase } from '../components/home/CategoryShowcase';
import { FeaturedCollections } from '../components/home/FeaturedCollections';
import { BestSellersSection } from '../components/home/BestSellersSection';
import { NewArrivalsSection } from '../components/home/NewArrivalsSection';
import { BrandStorySection } from '../components/home/BrandStorySection';
import { CraftsmanshipSection } from '../components/home/CraftsmanshipSection';
import { TestimonialsSection } from '../components/home/TestimonialsSection';
import { NewsletterSection } from '../components/home/NewsletterSection';

export const HomePage: React.FC = () => {
  return (
    <div className="space-y-6 pb-0">
      {/* 1. Large Editorial Hero Section */}
      <HeroSection />

      {/* 2. Visual Jewelry Category Showcase */}
      <CategoryShowcase />

      {/* 3. Featured Collections Edit */}
      <FeaturedCollections />

      {/* 4. Best Sellers Showcase */}
      <BestSellersSection />

      {/* 5. New Arrivals Showcase */}
      <NewArrivalsSection />

      {/* 6. Editorial Brand Story */}
      <BrandStorySection />

      {/* 7. Craftsmanship & Pillars */}
      <CraftsmanshipSection />

      {/* 8. Customer Testimonials */}
      <TestimonialsSection />

      {/* 9. Newsletter Subscription */}
      <NewsletterSection />
    </div>
  );
};
