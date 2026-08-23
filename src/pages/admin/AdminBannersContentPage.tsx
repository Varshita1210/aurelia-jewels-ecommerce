import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Save, Plus, Image as ImageIcon, Trash2, Edit2, CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { ImageUploader } from '../../components/admin/ImageUploader';
import { contentService, ContentBlockItem } from '../../services/contentService';
import { toast } from '../../store/useToastStore';

export const AdminBannersContentPage: React.FC = () => {
  const [banners, setBanners] = useState<ContentBlockItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Form Modal
  const [editingBanner, setEditingBanner] = useState<Partial<ContentBlockItem> | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchBanners = async () => {
    setLoading(true);
    const res = await contentService.getAllBlocks();
    if (res.success && res.data) {
      setBanners(res.data.filter((b) => b.type === 'banner'));
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchBanners();
  }, []);

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBanner?.title) return;

    setSubmitting(true);
    const key = editingBanner.key || `banner-${Date.now()}`;

    const payload: Partial<ContentBlockItem> = {
      key,
      type: 'banner',
      title: editingBanner.title,
      subtitle: editingBanner.subtitle,
      content: editingBanner.content,
      ctaText: editingBanner.ctaText || 'Shop Collection',
      ctaUrl: editingBanner.ctaUrl || '/shop',
      imageUrl: editingBanner.imageUrl || 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=1000&auto=format&fit=crop',
      startsAt: editingBanner.startsAt || undefined,
      expiresAt: editingBanner.expiresAt || undefined,
      isActive: editingBanner.isActive !== undefined ? editingBanner.isActive : true,
      status: 'PUBLISHED',
    };

    const res = await contentService.upsertBlock(payload);
    if (res.success) {
      toast.success('Promotional Banner Saved');
      setEditingBanner(null);
      fetchBanners();
    } else {
      toast.error('Failed to save banner', res.message);
    }
    setSubmitting(false);
  };

  const handleDeleteBanner = async (key: string) => {
    if (!window.confirm(`Delete banner "${key}"?`)) return;
    const res = await contentService.deleteBlock(key);
    if (res.success) {
      toast.warning('Banner Deleted');
      fetchBanners();
    } else {
      toast.error('Deletion failed', res.message);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-16 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-4">
        <div className="flex items-center gap-3">
          <Link to="/admin/content" className="p-2 bg-white border border-stone-200 rounded-sm text-stone-600 hover:text-charcoal-900">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="font-serif text-2xl font-semibold text-charcoal-900 flex items-center gap-2">
              <ImageIcon className="w-6 h-6 text-champagne-700" />
              Promotional Banners & Campaign Scheduling
            </h1>
            <p className="text-xs text-stone-500 mt-1">Create scheduled promotional cards with Cloudinary imagery displayed on the storefront based on active start and end dates.</p>
          </div>
        </div>
        <Button
          variant="gold"
          size="sm"
          onClick={() =>
            setEditingBanner({
              title: 'Festive Edit',
              subtitle: 'Discover pieces designed for celebrations.',
              ctaText: 'Shop Festive',
              ctaUrl: '/shop',
              imageUrl: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=1000&auto=format&fit=crop',
              isActive: true,
            })
          }
        >
          <Plus className="w-4 h-4 mr-1.5" />
          <span>New Banner</span>
        </Button>
      </div>

      {/* Banners Grid */}
      {loading ? (
        <div className="p-12 text-center text-xs text-stone-500 font-serif">Loading campaign banners...</div>
      ) : banners.length === 0 ? (
        <div className="p-12 bg-white border border-stone-200 text-center space-y-2 rounded-sm">
          <p className="font-serif text-lg text-charcoal-900">No promotional banners configured</p>
          <p className="text-xs text-stone-500">Click "New Banner" to add a campaign card (e.g. Festive Edit, Bridal Sale).</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {banners.map((b) => (
            <div key={b.id} className="bg-white rounded-sm border border-stone-200 overflow-hidden shadow-xs space-y-3">
              <div className="relative h-44 bg-stone-900 overflow-hidden">
                {b.imageUrl && <img src={b.imageUrl} alt="" className="w-full h-full object-cover opacity-60" />}
                <div className="absolute inset-0 p-4 flex flex-col justify-end text-white bg-gradient-to-t from-charcoal-950/80 to-transparent">
                  <h3 className="font-serif text-xl font-bold">{b.title}</h3>
                  {b.subtitle && <p className="text-xs text-stone-200 mt-0.5">{b.subtitle}</p>}
                </div>
              </div>

              <div className="p-4 space-y-3 text-xs text-stone-600">
                <div className="flex items-center justify-between text-[11px]">
                  <span>CTA: <strong className="text-charcoal-900">{b.ctaText}</strong> ({b.ctaUrl})</span>
                  {b.isActive ? (
                    <span className="text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-xs font-bold uppercase text-[9px]">Active</span>
                  ) : (
                    <span className="text-stone-600 bg-stone-100 px-2 py-0.5 rounded-xs font-bold uppercase text-[9px]">Inactive</span>
                  )}
                </div>

                <div className="text-[10px] text-stone-400 font-mono space-y-0.5">
                  <p>Start: {b.startsAt ? new Date(b.startsAt).toLocaleDateString() : 'Immediate'}</p>
                  <p>Expiry: {b.expiresAt ? new Date(b.expiresAt).toLocaleDateString() : 'No expiry'}</p>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-100">
                  <Button variant="outline" size="sm" onClick={() => setEditingBanner(b)} className="text-xs">
                    <Edit2 className="w-3.5 h-3.5 mr-1" /> Edit
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleDeleteBanner(b.key)} className="text-xs text-rose-600 border-rose-200 hover:bg-rose-50">
                    <Trash2 className="w-3.5 h-3.5 mr-1" /> Delete
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      {editingBanner && (
        <div className="fixed inset-0 z-50 bg-charcoal-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleSaveBanner} className="bg-white rounded-sm border border-stone-200 shadow-2xl max-w-lg w-full p-6 space-y-4 animate-scale-in">
            <h3 className="font-serif text-lg font-semibold text-charcoal-900 border-b border-stone-100 pb-2">
              {editingBanner.key ? 'Edit Banner' : 'Create Promotional Banner'}
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-stone-700 uppercase text-[10px] mb-1">Banner Title *</label>
                <Input
                  value={editingBanner.title || ''}
                  onChange={(e) => setEditingBanner({ ...editingBanner, title: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-stone-700 uppercase text-[10px] mb-1">Subtitle / Campaign Tagline</label>
                <Input
                  value={editingBanner.subtitle || ''}
                  onChange={(e) => setEditingBanner({ ...editingBanner, subtitle: e.target.value })}
                />
              </div>

              <div>
                <label className="block font-semibold text-stone-700 uppercase text-[10px] mb-1">Cloudinary Banner Image *</label>
                <ImageUploader
                  singleMode={true}
                  maxFiles={1}
                  folder="aurelia/content"
                  images={editingBanner.imageUrl ? [{ url: editingBanner.imageUrl, sortOrder: 0, isPrimary: true }] : []}
                  onChange={(imgs) => setEditingBanner({ ...editingBanner, imageUrl: imgs[0]?.url || '' })}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-stone-700 uppercase text-[10px] mb-1">CTA Text</label>
                  <Input
                    value={editingBanner.ctaText || 'Shop Collection'}
                    onChange={(e) => setEditingBanner({ ...editingBanner, ctaText: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 uppercase text-[10px] mb-1">CTA Link</label>
                  <Input
                    value={editingBanner.ctaUrl || '/shop'}
                    onChange={(e) => setEditingBanner({ ...editingBanner, ctaUrl: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-stone-700 uppercase text-[10px] mb-1">Scheduled Start Date</label>
                  <Input
                    type="date"
                    value={editingBanner.startsAt ? String(editingBanner.startsAt).slice(0, 10) : ''}
                    onChange={(e) => setEditingBanner({ ...editingBanner, startsAt: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 uppercase text-[10px] mb-1">Scheduled End Date</label>
                  <Input
                    type="date"
                    value={editingBanner.expiresAt ? String(editingBanner.expiresAt).slice(0, 10) : ''}
                    onChange={(e) => setEditingBanner({ ...editingBanner, expiresAt: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-stone-100">
              <Button type="button" variant="outline" size="sm" onClick={() => setEditingBanner(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="gold" size="sm" disabled={submitting}>
                {submitting ? 'Saving...' : 'Save Banner'}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
