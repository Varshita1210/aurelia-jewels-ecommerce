import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Facebook, Share2, ShieldCheck, Truck, RefreshCw, Youtube } from 'lucide-react';
import { contentService, HomeContentData } from '../../services/contentService';

export const Footer: React.FC = () => {
  const [footerData, setFooterData] = useState<HomeContentData['footer']>({
    description: 'Aurelia Jewels is a premier fine jewelry house offering ethically crafted luxury designs.',
    email: 'concierge@aureliajewels.com',
    phone: '+1 (800) 555-AURELIA',
    address: '740 Fifth Avenue, Suite 1200, New York, NY 10019',
    socialLinks: {
      instagram: 'https://instagram.com',
      facebook: 'https://facebook.com',
      pinterest: 'https://pinterest.com',
      youtube: 'https://youtube.com',
    },
  });

  useEffect(() => {
    contentService.getPublicHomeContent().then((res) => {
      if (res?.footer) {
        setFooterData(res.footer);
      }
    });
  }, []);

  return (
    <footer className="bg-charcoal-900 text-ivory-200 border-t border-champagne-500/20 pt-16 pb-12 mt-auto">
      {/* 1. Value Props Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16 pb-12 border-b border-charcoal-800">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          <div className="flex flex-col items-center gap-3 p-4">
            <div className="p-3 bg-charcoal-800 rounded-full text-champagne-400">
              <Truck className="w-6 h-6" />
            </div>
            <h4 className="font-serif text-lg text-ivory-100 font-medium">Insured Worldwide Shipping</h4>
            <p className="text-xs text-charcoal-400 max-w-xs leading-relaxed">
              Every package is fully insured, discreetly boxed, and tracked to your doorstep.
            </p>
          </div>

          <div className="flex flex-col items-center gap-3 p-4">
            <div className="p-3 bg-charcoal-800 rounded-full text-champagne-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h4 className="font-serif text-lg text-ivory-100 font-medium">100% Certified Materials</h4>
            <p className="text-xs text-charcoal-400 max-w-xs leading-relaxed">
              Hallmarked 18K solid gold and conflict-free diamonds with lifetime authenticity guarantee.
            </p>
          </div>

          <div className="flex flex-col items-center gap-3 p-4">
            <div className="p-3 bg-charcoal-800 rounded-full text-champagne-400">
              <RefreshCw className="w-6 h-6" />
            </div>
            <h4 className="font-serif text-lg text-ivory-100 font-medium">30-Day Bespoke Guarantee</h4>
            <p className="text-xs text-charcoal-400 max-w-xs leading-relaxed">
              Complimentary ring resizing, hassle-free returns, and dedicated concierge support.
            </p>
          </div>
        </div>
      </div>

      {/* 2. Main Footer Grid Columns */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Info Column */}
          <div className="lg:col-span-1 space-y-4">
            <Link to="/" className="inline-block">
              <span className="font-serif text-2xl font-bold tracking-[0.2em] text-ivory-50 uppercase">
                Aurelia
              </span>
              <span className="text-[9px] tracking-[0.35em] text-champagne-400 uppercase font-sans block">
                Jewels
              </span>
            </Link>
            <p className="font-serif italic text-champagne-300 text-xs">
              "{footerData?.description || 'Timeless pieces. Made to be remembered.'}"
            </p>
            <div className="text-[11px] text-charcoal-400 space-y-1 pt-1">
              {footerData?.email && <p>Email: {footerData.email}</p>}
              {footerData?.phone && <p>Phone: {footerData.phone}</p>}
            </div>
            <div className="flex items-center gap-3 pt-2 text-charcoal-400">
              {footerData?.socialLinks?.instagram && (
                <a href={footerData.socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-champagne-400 transition-colors p-1" aria-label="Instagram">
                  <Instagram className="w-4 h-4" />
                </a>
              )}
              {footerData?.socialLinks?.facebook && (
                <a href={footerData.socialLinks.facebook} target="_blank" rel="noopener noreferrer" className="hover:text-champagne-400 transition-colors p-1" aria-label="Facebook">
                  <Facebook className="w-4 h-4" />
                </a>
              )}
              {footerData?.socialLinks?.youtube && (
                <a href={footerData.socialLinks.youtube} target="_blank" rel="noopener noreferrer" className="hover:text-champagne-400 transition-colors p-1" aria-label="YouTube">
                  <Youtube className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          {/* Column 1: SHOP */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-widest text-champagne-400">
              SHOP
            </h4>
            <ul className="space-y-2 text-xs text-charcoal-300">
              <li>
                <Link to="/shop?filter=new" className="hover:text-ivory-50 transition-colors">New Arrivals</Link>
              </li>
              <li>
                <Link to="/shop?filter=bestsellers" className="hover:text-ivory-50 transition-colors">Best Sellers</Link>
              </li>
              <li>
                <Link to="/shop?category=necklaces" className="hover:text-ivory-50 transition-colors">Necklaces</Link>
              </li>
              <li>
                <Link to="/shop?category=earrings" className="hover:text-ivory-50 transition-colors">Earrings</Link>
              </li>
              <li>
                <Link to="/shop?category=rings" className="hover:text-ivory-50 transition-colors">Rings</Link>
              </li>
              <li>
                <Link to="/shop?category=bracelets" className="hover:text-ivory-50 transition-colors">Bracelets</Link>
              </li>
            </ul>
          </div>

          {/* Column 2: CUSTOMER CARE */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-widest text-champagne-400">
              CUSTOMER CARE
            </h4>
            <ul className="space-y-2 text-xs text-charcoal-300">
              <li>
                <Link to="/about" className="hover:text-ivory-50 transition-colors">Contact Concierge</Link>
              </li>
              <li>
                <a href="#shipping" className="hover:text-ivory-50 transition-colors">Shipping & Delivery</a>
              </li>
              <li>
                <a href="#returns" className="hover:text-ivory-50 transition-colors">Returns & Exchanges</a>
              </li>
              <li>
                <a href="#faqs" className="hover:text-ivory-50 transition-colors">FAQs</a>
              </li>
              <li>
                <a href="#care" className="hover:text-ivory-50 transition-colors">Jewelry Care Guide</a>
              </li>
            </ul>
          </div>

          {/* Column 3: ABOUT */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-widest text-champagne-400">
              ABOUT
            </h4>
            <ul className="space-y-2 text-xs text-charcoal-300">
              <li>
                <Link to="/about" className="hover:text-ivory-50 transition-colors">Our Story</Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-ivory-50 transition-colors">Craftsmanship</Link>
              </li>
              <li>
                <a href="#journal" className="hover:text-ivory-50 transition-colors">Journal & Stories</a>
              </li>
            </ul>
          </div>

          {/* Column 4: ACCOUNT */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-widest text-champagne-400">
              ACCOUNT
            </h4>
            <ul className="space-y-2 text-xs text-charcoal-300">
              <li>
                <Link to="/account" className="hover:text-ivory-50 transition-colors">My Account</Link>
              </li>
              <li>
                <Link to="/account" className="hover:text-ivory-50 transition-colors">Orders & Tracking</Link>
              </li>
              <li>
                <Link to="/wishlist" className="hover:text-ivory-50 transition-colors">Wishlist</Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* 3. Bottom Bar with Payment Icons & Copyright */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 border-t border-charcoal-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-charcoal-500">
        <p>&copy; {new Date().getFullYear()} AURELIA JEWELS INC. ALL RIGHTS RESERVED.</p>

        {/* Payment Placeholders */}
        <div className="flex items-center gap-3 text-[10px] uppercase font-mono tracking-tighter text-charcoal-400">
          <span className="px-2 py-1 bg-charcoal-800 border border-charcoal-700 rounded-xs">VISA</span>
          <span className="px-2 py-1 bg-charcoal-800 border border-charcoal-700 rounded-xs">MASTERCARD</span>
          <span className="px-2 py-1 bg-charcoal-800 border border-charcoal-700 rounded-xs">AMEX</span>
          <span className="px-2 py-1 bg-charcoal-800 border border-charcoal-700 rounded-xs">APPLE PAY</span>
          <span className="px-2 py-1 bg-charcoal-800 border border-charcoal-700 rounded-xs">UPI</span>
        </div>

        <div className="flex items-center gap-6 text-xs">
          <a href="#privacy" className="hover:text-charcoal-300">Privacy Policy</a>
          <a href="#terms" className="hover:text-charcoal-300">Terms & Conditions</a>
        </div>
      </div>
    </footer>
  );
};
