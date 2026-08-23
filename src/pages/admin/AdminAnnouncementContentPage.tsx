import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Save, Megaphone, CheckCircle2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { contentService, ContentBlockItem } from '../../services/contentService';
import { toast } from '../../store/useToastStore';

export const AdminAnnouncementContentPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [message, setMessage] = useState('Complimentary insured shipping on all orders above ₹5,000.');
  const [ctaUrl, setCtaUrl] = useState('/shop');
  const [startsAt, setStartsAt] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    contentService.getBlockByKey('announcement-bar').then((res) => {
      if (res.success && res.data) {
        const b = res.data;
        setMessage(b.content || 'Complimentary insured shipping on all orders above ₹5,000.');
        setCtaUrl(b.ctaUrl || '/shop');
        setStartsAt(b.startsAt ? b.startsAt.slice(0, 10) : '');
        setExpiresAt(b.expiresAt ? b.expiresAt.slice(0, 10) : '');
        setIsActive(b.isActive);
      }
      setLoading(false);
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const payload: Partial<ContentBlockItem> = {
      key: 'announcement-bar',
      type: 'announcement',
      content: message,
      ctaUrl,
      startsAt: startsAt || undefined,
      expiresAt: expiresAt || undefined,
      isActive,
      status: 'PUBLISHED',
    };

    const res = await contentService.upsertBlock(payload);
    if (res.success) {
      toast.success('Announcement Bar Updated', 'Top bar ticker message updated.');
    } else {
      toast.error('Failed to save announcement', res.message);
    }
    setSubmitting(false);
  };

  if (loading) {
    return <div className="p-12 text-center text-xs text-stone-500 font-serif">Loading announcement settings...</div>;
  }

  return (
    <div className="space-y-6 animate-fade-in pb-16 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-stone-200 pb-4">
        <div className="flex items-center gap-3">
          <Link to="/admin/content" className="p-2 bg-white border border-stone-200 rounded-sm text-stone-600 hover:text-charcoal-900">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="font-serif text-2xl font-semibold text-charcoal-900 flex items-center gap-2">
              <Megaphone className="w-6 h-6 text-champagne-700" />
              Announcement Bar Ticker
            </h1>
            <p className="text-xs text-stone-500">Edit top bar promo message, destination link, and date scheduling.</p>
          </div>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white p-6 rounded-sm border border-stone-200 shadow-xs space-y-4">
          <h3 className="font-serif text-lg font-semibold text-charcoal-900 border-b border-stone-100 pb-2">
            Announcement Content & Target Link
          </h3>

          <div>
            <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
              Ticker Message Text *
            </label>
            <Input
              placeholder="e.g. Complimentary shipping on orders above ₹5,000."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
              Destination URL (Optional)
            </label>
            <Input
              placeholder="e.g. /shop"
              value={ctaUrl}
              onChange={(e) => setCtaUrl(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                Schedule Start Date
              </label>
              <Input
                type="date"
                value={startsAt}
                onChange={(e) => setStartsAt(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                Schedule End Date
              </label>
              <Input
                type="date"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
              />
            </div>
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
              {isActive ? 'Active on Storefront Header' : 'Inactive'}
            </span>
          </div>
        </div>

        {/* Live Preview Card */}
        <div className="p-4 bg-charcoal-950 text-white rounded-sm text-center text-xs font-medium space-y-1 shadow-md">
          <p className="text-[10px] uppercase font-bold text-champagne-300 tracking-wider">Live Top Bar Preview:</p>
          <p className="text-stone-200">{message || 'Complimentary shipping on orders above ₹5,000.'}</p>
        </div>

        <Button type="submit" variant="gold" size="md" fullWidth disabled={submitting}>
          <Save className="w-4 h-4 mr-1.5" />
          <span>{submitting ? 'Saving...' : 'Save Announcement'}</span>
        </Button>
      </form>
    </div>
  );
};
