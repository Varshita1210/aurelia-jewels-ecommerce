import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Layout,
  Megaphone,
  Image as ImageIcon,
  Grid,
  Info,
  Share2,
  CheckCircle2,
  Clock,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { contentService, ContentBlockItem } from '../../services/contentService';
import { toast } from '../../store/useToastStore';

export const AdminContentDashboardPage: React.FC = () => {
  const [blocks, setBlocks] = useState<ContentBlockItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBlocks = async () => {
    setLoading(true);
    const res = await contentService.getAllBlocks();
    if (res.success && res.data) {
      setBlocks(res.data);
    } else {
      toast.error('Failed to load content blocks', res.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchBlocks();
  }, []);

  const getStatus = (key: string) => {
    const b = blocks.find((item) => item.key === key);
    if (!b) return { label: 'Unconfigured', color: 'bg-stone-100 text-stone-500' };
    if (!b.isActive) return { label: 'Inactive', color: 'bg-stone-100 text-stone-600' };
    return { label: 'Active', color: 'bg-emerald-100 text-emerald-800' };
  };

  return (
    <div className="space-y-8 animate-fade-in pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-charcoal-900 flex items-center gap-2">
            <Layout className="w-6 h-6 text-champagne-700" />
            Storefront Content Management (CMS)
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Manage your homepage hero, announcement bar, promotional banners, featured collections, about section, and social media links without editing source code.
          </p>
        </div>
        <button
          onClick={fetchBlocks}
          className="p-2 text-stone-600 hover:text-charcoal-900 bg-white border border-stone-200 rounded-sm transition-colors flex items-center gap-1.5 text-xs font-semibold"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh CMS</span>
        </button>
      </div>

      {/* CMS Navigation Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Homepage Hero */}
        <div className="p-6 bg-white rounded-sm border border-stone-200 shadow-xs space-y-4 hover:border-champagne-400 transition-colors">
          <div className="flex items-center justify-between">
            <div className="p-2.5 bg-amber-50 rounded-xs text-amber-800">
              <Layout className="w-5 h-5" />
            </div>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-xs uppercase ${getStatus('homepage-hero').color}`}>
              {getStatus('homepage-hero').label}
            </span>
          </div>

          <div>
            <h3 className="font-serif text-lg font-semibold text-charcoal-900">Homepage Hero</h3>
            <p className="text-xs text-stone-500 mt-1">Heading, Subheading, Call-To-Action buttons, and Desktop/Mobile hero imagery.</p>
          </div>

          <Link to="/admin/content/hero" className="block">
            <Button variant="outline" size="sm" fullWidth className="text-xs justify-between">
              <span>Manage Hero</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>

        {/* Announcement Bar */}
        <div className="p-6 bg-white rounded-sm border border-stone-200 shadow-xs space-y-4 hover:border-champagne-400 transition-colors">
          <div className="flex items-center justify-between">
            <div className="p-2.5 bg-purple-50 rounded-xs text-purple-800">
              <Megaphone className="w-5 h-5" />
            </div>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-xs uppercase ${getStatus('announcement-bar').color}`}>
              {getStatus('announcement-bar').label}
            </span>
          </div>

          <div>
            <h3 className="font-serif text-lg font-semibold text-charcoal-900">Announcement Bar</h3>
            <p className="text-xs text-stone-500 mt-1">Top header ticker message (e.g. Free shipping, promotional alerts, countdowns).</p>
          </div>

          <Link to="/admin/content/announcement" className="block">
            <Button variant="outline" size="sm" fullWidth className="text-xs justify-between">
              <span>Manage Announcement</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>

        {/* Promotional Banners */}
        <div className="p-6 bg-white rounded-sm border border-stone-200 shadow-xs space-y-4 hover:border-champagne-400 transition-colors">
          <div className="flex items-center justify-between">
            <div className="p-2.5 bg-emerald-50 rounded-xs text-emerald-800">
              <ImageIcon className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-xs uppercase bg-emerald-100 text-emerald-800">
              {blocks.filter((b) => b.type === 'banner').length} Banners
            </span>
          </div>

          <div>
            <h3 className="font-serif text-lg font-semibold text-charcoal-900">Promotional Banners</h3>
            <p className="text-xs text-stone-500 mt-1">Scheduled promotional cards (Festive Edit, Bridal Sale, Seasonal Campaigns).</p>
          </div>

          <Link to="/admin/content/banners" className="block">
            <Button variant="outline" size="sm" fullWidth className="text-xs justify-between">
              <span>Manage Banners</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>

        {/* Featured Collections */}
        <div className="p-6 bg-white rounded-sm border border-stone-200 shadow-xs space-y-4 hover:border-champagne-400 transition-colors">
          <div className="flex items-center justify-between">
            <div className="p-2.5 bg-blue-50 rounded-xs text-blue-800">
              <Grid className="w-5 h-5" />
            </div>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-xs uppercase ${getStatus('featured-collections').color}`}>
              {getStatus('featured-collections').label}
            </span>
          </div>

          <div>
            <h3 className="font-serif text-lg font-semibold text-charcoal-900">Featured Collections</h3>
            <p className="text-xs text-stone-500 mt-1">Select which jewelry collections appear on the homepage grid and set order.</p>
          </div>

          <Link to="/admin/content/featured-collections" className="block">
            <Button variant="outline" size="sm" fullWidth className="text-xs justify-between">
              <span>Select Featured Collections</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>

        {/* About Section & Brand Story */}
        <div className="p-6 bg-white rounded-sm border border-stone-200 shadow-xs space-y-4 hover:border-champagne-400 transition-colors">
          <div className="flex items-center justify-between">
            <div className="p-2.5 bg-amber-50 rounded-xs text-amber-800">
              <Info className="w-5 h-5" />
            </div>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-xs uppercase ${getStatus('about-section').color}`}>
              {getStatus('about-section').label}
            </span>
          </div>

          <div>
            <h3 className="font-serif text-lg font-semibold text-charcoal-900">About & Brand Story</h3>
            <p className="text-xs text-stone-500 mt-1">Craftsmanship story, heritage description, craftsmanship imagery, and video link.</p>
          </div>

          <Link to="/admin/content/about-footer" className="block">
            <Button variant="outline" size="sm" fullWidth className="text-xs justify-between">
              <span>Edit About Section</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>

        {/* Footer & Social Media Links */}
        <div className="p-6 bg-white rounded-sm border border-stone-200 shadow-xs space-y-4 hover:border-champagne-400 transition-colors">
          <div className="flex items-center justify-between">
            <div className="p-2.5 bg-rose-50 rounded-xs text-rose-800">
              <Share2 className="w-5 h-5" />
            </div>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-xs uppercase ${getStatus('footer-content').color}`}>
              {getStatus('footer-content').label}
            </span>
          </div>

          <div>
            <h3 className="font-serif text-lg font-semibold text-charcoal-900">Footer & Social Links</h3>
            <p className="text-xs text-stone-500 mt-1">Brand bio, contact email, concierge phone, boutique address, Instagram, Facebook URLs.</p>
          </div>

          <Link to="/admin/content/about-footer" className="block">
            <Button variant="outline" size="sm" fullWidth className="text-xs justify-between">
              <span>Edit Footer & Social Links</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
