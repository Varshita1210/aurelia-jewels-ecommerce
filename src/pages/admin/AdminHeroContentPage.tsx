import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Layout, Eye, CheckCircle2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { ImageUploader } from '../../components/admin/ImageUploader';
import { contentService, ContentBlockItem } from '../../services/contentService';
import { toast } from '../../store/useToastStore';

export const AdminHeroContentPage: React.FC = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [heading, setHeading] = useState('Timeless pieces, made for every chapter.');
  const [subheading, setSubheading] = useState('Handcrafted fine jewelry designed to celebrate life\'s unforgettable moments.');
  const [ctaText, setCtaText] = useState('Explore Collection');
  const [ctaUrl, setCtaUrl] = useState('/shop');
  const [desktopImage, setDesktopImage] = useState('https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=2070&auto=format&fit=crop');
  const [mobileImage, setMobileImage] = useState('https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=2070&auto=format&fit=crop');
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    contentService.getBlockByKey('homepage-hero').then((res) => {
      if (res.success && res.data) {
        const b = res.data;
        setHeading(b.title || 'Timeless pieces, made for every chapter.');
        setSubheading(b.subtitle || '');
        setCtaText(b.ctaText || 'Explore Collection');
        setCtaUrl(b.ctaUrl || '/shop');
        setDesktopImage(b.imageUrl || '');
        setMobileImage(b.mobileImageUrl || b.imageUrl || '');
        setIsActive(b.isActive);
      }
      setLoading(false);
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const payload: Partial<ContentBlockItem> = {
      key: 'homepage-hero',
      type: 'hero',
      title: heading,
      subtitle: subheading,
      ctaText,
      ctaUrl,
      imageUrl: desktopImage,
      mobileImageUrl: mobileImage,
      isActive,
      status: 'PUBLISHED',
    };

    const res = await contentService.upsertBlock(payload);
    if (res.success) {
      toast.success('Homepage Hero Updated', 'Storefront hero updated successfully.');
    } else {
      toast.error('Failed to save hero', res.message);
    }
    setSubmitting(false);
  };

  if (loading) {
    return <div className="p-12 text-center text-xs text-stone-500 font-serif">Loading hero settings...</div>;
  }

  return (
    <div className="space-y-8 animate-fade-in pb-16 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-stone-200 pb-4">
        <div className="flex items-center gap-3">
          <Link to="/admin/content" className="p-2 bg-white border border-stone-200 rounded-sm text-stone-600 hover:text-charcoal-900">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="font-serif text-2xl font-semibold text-charcoal-900 flex items-center gap-2">
              <Layout className="w-6 h-6 text-champagne-700" />
              Homepage Hero Management
            </h1>
            <p className="text-xs text-stone-500">Edit hero typography, CTA destination buttons, and Cloudinary background imagery.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column: Input Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-white p-6 rounded-sm border border-stone-200 shadow-xs space-y-4">
            <h3 className="font-serif text-lg font-semibold text-charcoal-900 border-b border-stone-100 pb-2">
              Typography & Copywriting
            </h3>

            <div>
              <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                Main Heading *
              </label>
              <textarea
                rows={2}
                value={heading}
                onChange={(e) => setHeading(e.target.value)}
                className="w-full text-xs p-2.5 border border-stone-300 rounded-xs focus:outline-none focus:border-champagne-500 font-serif text-base"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                Subheading / Tagline
              </label>
              <textarea
                rows={2}
                value={subheading}
                onChange={(e) => setSubheading(e.target.value)}
                className="w-full text-xs p-2.5 border border-stone-300 rounded-xs focus:outline-none focus:border-champagne-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                  CTA Button Label
                </label>
                <Input
                  value={ctaText}
                  onChange={(e) => setCtaText(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                  CTA Destination URL
                </label>
                <Input
                  value={ctaUrl}
                  onChange={(e) => setCtaUrl(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-sm border border-stone-200 shadow-xs space-y-4">
            <h3 className="font-serif text-lg font-semibold text-charcoal-900 border-b border-stone-100 pb-2">
              Cloudinary Background Imagery & Visibility
            </h3>

            <div>
              <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                Desktop Background Image (Cloudinary) *
              </label>
              <ImageUploader
                singleMode={true}
                maxFiles={1}
                folder="aurelia/content"
                images={desktopImage ? [{ url: desktopImage, sortOrder: 0, isPrimary: true }] : []}
                onChange={(imgs) => setDesktopImage(imgs[0]?.url || '')}
              />
            </div>

            <div className="flex items-center gap-3 pt-2">
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
              </label>
              <span className="text-xs font-semibold text-charcoal-900">
                {isActive ? 'Published on Storefront' : 'Draft / Inactive'}
              </span>
            </div>
          </div>

          <Button type="submit" variant="gold" size="md" fullWidth disabled={submitting}>
            <Save className="w-4 h-4 mr-1.5" />
            <span>{submitting ? 'Publishing...' : 'Save & Publish Hero'}</span>
          </Button>
        </form>

        {/* Right Column: Realistic Live Preview Card */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-lg font-semibold text-charcoal-900 flex items-center gap-2">
              <Eye className="w-5 h-5 text-champagne-700" />
              Live Storefront Preview
            </h3>
            <span className="text-[10px] bg-stone-100 text-stone-600 px-2 py-0.5 rounded-xs font-mono">
              Cloudinary Render
            </span>
          </div>

          <div className="relative rounded-sm overflow-hidden border border-stone-300 shadow-md min-h-[360px] flex items-center justify-center p-8 bg-charcoal-950 text-white text-center">
            {/* Background Image */}
            {desktopImage && (
              <img
                src={desktopImage}
                alt="Preview"
                className="absolute inset-0 w-full h-full object-cover opacity-45"
              />
            )}

            <div className="relative z-10 space-y-4 max-w-sm">
              <span className="text-[9px] uppercase tracking-widest text-champagne-300 font-bold bg-charcoal-900/60 backdrop-blur-xs px-2.5 py-1 rounded-xs inline-block">
                Aurelia Fine Jewelry
              </span>
              <h2 className="font-serif text-2xl font-semibold leading-tight text-white drop-shadow-md">
                {heading || 'Timeless pieces, made for every chapter.'}
              </h2>
              <p className="text-xs text-stone-200 leading-relaxed drop-shadow-xs">
                {subheading}
              </p>
              <div className="pt-2">
                <span className="inline-block bg-champagne-400 text-charcoal-900 font-serif font-bold text-xs px-5 py-2.5 rounded-xs shadow-lg">
                  {ctaText || 'Explore Collection'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
