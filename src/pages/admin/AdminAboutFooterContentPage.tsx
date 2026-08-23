import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Save, Info, Share2, Search, CheckCircle2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { ImageUploader } from '../../components/admin/ImageUploader';
import { contentService } from '../../services/contentService';
import { toast } from '../../store/useToastStore';

export const AdminAboutFooterContentPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // About Section State
  const [aboutHeading, setAboutHeading] = useState('Craftsmanship & Elegance');
  const [aboutStory, setAboutStory] = useState('At Aurelia Jewels, every piece is ethically sourced and meticulously handcrafted by master artisans to deliver timeless luxury that lasts a lifetime.');
  const [aboutImage, setAboutImage] = useState('https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=1000&auto=format&fit=crop');
  const [aboutCtaText, setAboutCtaText] = useState('Read Our Story');
  const [aboutCtaUrl, setAboutCtaUrl] = useState('/about');

  // Footer & Contact Info State
  const [footerDesc, setFooterDesc] = useState('Aurelia Jewels is a premier fine jewelry house offering ethically crafted luxury designs.');
  const [contactEmail, setContactEmail] = useState('concierge@aureliajewels.com');
  const [contactPhone, setContactPhone] = useState('+1 (800) 555-AURELIA');
  const [contactAddress, setContactAddress] = useState('740 Fifth Avenue, Suite 1200, New York, NY 10019');

  // Social Links State
  const [instagram, setInstagram] = useState('https://instagram.com');
  const [facebook, setFacebook] = useState('https://facebook.com');
  const [pinterest, setPinterest] = useState('https://pinterest.com');
  const [youtube, setYoutube] = useState('https://youtube.com');

  // Global Homepage SEO State
  const [seoTitle, setSeoTitle] = useState('Aurelia Jewels | Fine Handcrafted Luxury Jewelry');
  const [seoDesc, setSeoDesc] = useState('Discover ethically sourced diamond rings, gold necklaces, and fine gemstone jewelry crafted with perfection.');

  useEffect(() => {
    Promise.all([
      contentService.getBlockByKey('about-section'),
      contentService.getBlockByKey('footer-content'),
      contentService.getBlockByKey('seo-homepage'),
    ]).then(([aboutRes, footerRes, seoRes]) => {
      if (aboutRes.success && aboutRes.data) {
        const b = aboutRes.data;
        setAboutHeading(b.title || 'Craftsmanship & Elegance');
        setAboutStory(b.content || '');
        setAboutImage(b.imageUrl || '');
        setAboutCtaText(b.ctaText || 'Read Our Story');
        setAboutCtaUrl(b.ctaUrl || '/about');
      }

      if (footerRes.success && footerRes.data) {
        const f = footerRes.data;
        setFooterDesc(f.content || '');
        const meta = f.metadata as any || {};
        if (meta.email) setContactEmail(meta.email);
        if (meta.phone) setContactPhone(meta.phone);
        if (meta.address) setContactAddress(meta.address);
        if (meta.socialLinks) {
          if (meta.socialLinks.instagram) setInstagram(meta.socialLinks.instagram);
          if (meta.socialLinks.facebook) setFacebook(meta.socialLinks.facebook);
          if (meta.socialLinks.pinterest) setPinterest(meta.socialLinks.pinterest);
          if (meta.socialLinks.youtube) setYoutube(meta.socialLinks.youtube);
        }
      }

      if (seoRes.success && seoRes.data) {
        const s = seoRes.data;
        setSeoTitle(s.title || '');
        setSeoDesc(s.content || '');
      }

      setLoading(false);
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    // 1. Save About Section
    await contentService.upsertBlock({
      key: 'about-section',
      type: 'about',
      title: aboutHeading,
      content: aboutStory,
      imageUrl: aboutImage,
      ctaText: aboutCtaText,
      ctaUrl: aboutCtaUrl,
      isActive: true,
      status: 'PUBLISHED',
    });

    // 2. Save Footer & Social Content
    await contentService.upsertBlock({
      key: 'footer-content',
      type: 'footer',
      content: footerDesc,
      metadata: {
        email: contactEmail,
        phone: contactPhone,
        address: contactAddress,
        socialLinks: { instagram, facebook, pinterest, youtube },
      },
      isActive: true,
      status: 'PUBLISHED',
    });

    // 3. Save Homepage SEO Metadata
    await contentService.upsertBlock({
      key: 'seo-homepage',
      type: 'seo',
      title: seoTitle,
      content: seoDesc,
      isActive: true,
      status: 'PUBLISHED',
    });

    toast.success('Content & SEO Saved', 'Storefront about section, footer info, social links, and SEO updated.');
    setSubmitting(false);
  };

  if (loading) {
    return <div className="p-12 text-center text-xs text-stone-500 font-serif">Loading content settings...</div>;
  }

  return (
    <div className="space-y-8 animate-fade-in pb-16 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-stone-200 pb-4">
        <div className="flex items-center gap-3">
          <Link to="/admin/content" className="p-2 bg-white border border-stone-200 rounded-sm text-stone-600 hover:text-charcoal-900">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="font-serif text-2xl font-semibold text-charcoal-900 flex items-center gap-2">
              <Info className="w-6 h-6 text-champagne-700" />
              About, Footer, Social Links & SEO Management
            </h1>
            <p className="text-xs text-stone-500">Edit brand narrative, concierge contact information, social links, and global search engine metadata.</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* About Section Block */}
        <div className="bg-white p-6 rounded-sm border border-stone-200 shadow-xs space-y-4">
          <h3 className="font-serif text-lg font-semibold text-charcoal-900 border-b border-stone-100 pb-2 flex items-center gap-2">
            <Info className="w-5 h-5 text-champagne-700" />
            1. Homepage Brand Story & About Section
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">Heading</label>
              <Input value={aboutHeading} onChange={(e) => setAboutHeading(e.target.value)} required />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">Brand Narrative / Story</label>
              <textarea
                rows={3}
                value={aboutStory}
                onChange={(e) => setAboutStory(e.target.value)}
                className="w-full text-xs p-2.5 border border-stone-300 rounded-xs focus:outline-none focus:border-champagne-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">About Feature Image (Cloudinary)</label>
              <ImageUploader
                singleMode={true}
                maxFiles={1}
                folder="aurelia/content"
                images={aboutImage ? [{ url: aboutImage, sortOrder: 0, isPrimary: true }] : []}
                onChange={(imgs) => setAboutImage(imgs[0]?.url || '')}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">CTA Link</label>
              <Input value={aboutCtaUrl} onChange={(e) => setAboutCtaUrl(e.target.value)} />
            </div>
          </div>
        </div>

        {/* Footer Contact Info */}
        <div className="bg-white p-6 rounded-sm border border-stone-200 shadow-xs space-y-4">
          <h3 className="font-serif text-lg font-semibold text-charcoal-900 border-b border-stone-100 pb-2 flex items-center gap-2">
            <Share2 className="w-5 h-5 text-champagne-700" />
            2. Footer Brand Bio & Concierge Contact Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">Footer Brand Bio</label>
              <Input value={footerDesc} onChange={(e) => setFooterDesc(e.target.value)} />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">Contact Email</label>
              <Input value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">Concierge Phone</label>
              <Input value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">Boutique Address</label>
              <Input value={contactAddress} onChange={(e) => setContactAddress(e.target.value)} />
            </div>
          </div>
        </div>

        {/* Social Media Links */}
        <div className="bg-white p-6 rounded-sm border border-stone-200 shadow-xs space-y-4">
          <h3 className="font-serif text-lg font-semibold text-charcoal-900 border-b border-stone-100 pb-2">
            3. Official Social Media Channels
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">Instagram URL</label>
              <Input value={instagram} onChange={(e) => setInstagram(e.target.value)} />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">Facebook URL</label>
              <Input value={facebook} onChange={(e) => setFacebook(e.target.value)} />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">Pinterest URL</label>
              <Input value={pinterest} onChange={(e) => setPinterest(e.target.value)} />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">YouTube URL</label>
              <Input value={youtube} onChange={(e) => setYoutube(e.target.value)} />
            </div>
          </div>
        </div>

        {/* Global SEO Metadata */}
        <div className="bg-white p-6 rounded-sm border border-stone-200 shadow-xs space-y-4">
          <h3 className="font-serif text-lg font-semibold text-charcoal-900 border-b border-stone-100 pb-2 flex items-center gap-2">
            <Search className="w-5 h-5 text-champagne-700" />
            4. Global Search Engine Optimization (SEO)
          </h3>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">Homepage SEO Meta Title</label>
              <Input value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">Homepage SEO Meta Description</label>
              <textarea
                rows={2}
                value={seoDesc}
                onChange={(e) => setSeoDesc(e.target.value)}
                className="w-full text-xs p-2.5 border border-stone-300 rounded-xs focus:outline-none focus:border-champagne-500"
              />
            </div>
          </div>
        </div>

        <Button type="submit" variant="gold" size="md" fullWidth disabled={submitting}>
          <Save className="w-4 h-4 mr-1.5" />
          <span>{submitting ? 'Saving...' : 'Save About, Footer & SEO Settings'}</span>
        </Button>
      </form>
    </div>
  );
};
