import React from 'react';
import { Rating } from '../ui/Rating';

export const TestimonialsSection: React.FC = () => {
  const testimonials = [
    {
      quote: "Every detail feels so thoughtful. The necklace became my everyday favorite.",
      name: "Genevieve T.",
      location: "Verified Collector &bull; New York",
      item: "Aurora Diamond Necklace",
      rating: 5,
    },
    {
      quote: "Beautiful packaging, beautiful piece, and an even better experience.",
      name: "Sophia A.",
      location: "Verified Collector &bull; London",
      item: "Celeste Pearl Earrings",
      rating: 5,
    },
    {
      quote: "The quality is incredible. It looks even more beautiful in person.",
      name: "Victoria S.",
      location: "Verified Collector &bull; Dubai",
      item: "Luna Tennis Bracelet",
      rating: 5,
    },
  ];

  return (
    <section className="bg-ivory-50 py-20 border-y border-ivory-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto mb-12 space-y-2">
          <span className="text-xs uppercase tracking-[0.25em] text-champagne-600 font-semibold block">
            Collector Experiences
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-normal text-charcoal-900">
            Loved by Jewelry Enthusiasts
          </h2>
          <div className="w-12 h-0.5 bg-champagne-400 mx-auto mt-3" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((t, index) => (
            <div
              key={index}
              className="p-8 rounded-sm bg-ivory-100 border border-ivory-300 shadow-xs flex flex-col justify-between space-y-6"
            >
              <Rating value={t.rating} size="sm" />
              
              <p className="font-serif italic text-charcoal-800 text-base leading-relaxed">
                "{t.quote}"
              </p>
              
              <div className="pt-4 border-t border-ivory-200">
                <p className="text-xs font-semibold text-charcoal-900 uppercase tracking-wider">
                  {t.name}
                </p>
                <p className="text-[11px] text-charcoal-500 mt-0.5">
                  <span dangerouslySetInnerHTML={{ __html: t.location }} /> &bull; <span className="text-champagne-600 font-medium">{t.item}</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
