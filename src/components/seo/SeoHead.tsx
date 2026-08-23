import React, { useEffect } from 'react';

interface SeoHeadProps {
  title?: string;
  description?: string;
  image?: string;
  canonicalUrl?: string;
  type?: string;
}

export const SeoHead: React.FC<SeoHeadProps> = ({
  title = 'Aurelia Jewels | Handcrafted Fine Luxury Jewelry',
  description = 'Explore ethically sourced diamond rings, gold necklaces, and fine gemstone jewelry crafted with master precision at Aurelia Jewels.',
  image = 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=1200',
  canonicalUrl = window.location.href,
  type = 'website',
}) => {
  useEffect(() => {
    // 1. Title
    document.title = title;

    // 2. Helper to set/update meta tag
    const updateMetaTag = (nameOrProperty: string, value: string, isProperty = false) => {
      const selector = isProperty ? `meta[property="${nameOrProperty}"]` : `meta[name="${nameOrProperty}"]`;
      let element = document.querySelector(selector);
      if (!element) {
        element = document.createElement('meta');
        if (isProperty) {
          element.setAttribute('property', nameOrProperty);
        } else {
          element.setAttribute('name', nameOrProperty);
        }
        document.head.appendChild(element);
      }
      element.setAttribute('content', value);
    };

    // 3. Update Standard & OpenGraph Tags
    updateMetaTag('description', description);
    updateMetaTag('og:title', title, true);
    updateMetaTag('og:description', description, true);
    updateMetaTag('og:image', image, true);
    updateMetaTag('og:url', canonicalUrl, true);
    updateMetaTag('og:type', type, true);

    // 4. Twitter Card
    updateMetaTag('twitter:card', 'summary_large_image');
    updateMetaTag('twitter:title', title);
    updateMetaTag('twitter:description', description);
    updateMetaTag('twitter:image', image);

    // 5. Canonical Link
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);
  }, [title, description, image, canonicalUrl, type]);

  return null;
};
