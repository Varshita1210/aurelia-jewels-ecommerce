import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Save, Grid, CheckCircle2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { contentService } from '../../services/contentService';
import { adminService } from '../../services/adminService';
import { toast } from '../../store/useToastStore';

export const AdminFeaturedCollectionsContentPage: React.FC = () => {
  const [collections, setCollections] = useState<any[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([
      adminService.getCollections(),
      contentService.getBlockByKey('featured-collections'),
    ]).then(([colRes, cmsRes]) => {
      if (colRes.success && colRes.data) {
        setCollections(colRes.data);
      }

      if (cmsRes.success && cmsRes.data) {
        const meta = cmsRes.data.metadata as any || {};
        if (Array.isArray(meta.collectionIds)) {
          setSelectedIds(meta.collectionIds);
        }
      }
      setLoading(false);
    });
  }, []);

  const toggleCollection = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((item) => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const res = await contentService.upsertBlock({
      key: 'featured-collections',
      type: 'featured_collections',
      title: 'Featured Collections Grid',
      metadata: { collectionIds: selectedIds },
      isActive: true,
      status: 'PUBLISHED',
    });

    if (res.success) {
      toast.success('Featured Collections Saved', `Selected ${selectedIds.length} collections for homepage display.`);
    } else {
      toast.error('Failed to save featured collections', res.message);
    }
    setSubmitting(false);
  };

  if (loading) {
    return <div className="p-12 text-center text-xs text-stone-500 font-serif">Loading collections...</div>;
  }

  return (
    <div className="space-y-6 animate-fade-in pb-16 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-stone-200 pb-4">
        <div className="flex items-center gap-3">
          <Link to="/admin/content" className="p-2 bg-white border border-stone-200 rounded-sm text-stone-600 hover:text-charcoal-900">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="font-serif text-2xl font-semibold text-charcoal-900 flex items-center gap-2">
              <Grid className="w-6 h-6 text-champagne-700" />
              Featured Collections Management
            </h1>
            <p className="text-xs text-stone-500">Select which collections appear on the main storefront homepage grid.</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white p-6 rounded-sm border border-stone-200 shadow-xs space-y-4">
          <h3 className="font-serif text-lg font-semibold text-charcoal-900 border-b border-stone-100 pb-2">
            Available Store Collections ({collections.length})
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {collections.map((col) => {
              const isSelected = selectedIds.includes(col.id);
              return (
                <div
                  key={col.id}
                  onClick={() => toggleCollection(col.id)}
                  className={`p-4 rounded-sm border cursor-pointer transition-all flex items-center justify-between ${
                    isSelected
                      ? 'border-champagne-500 bg-amber-50/50 shadow-xs'
                      : 'border-stone-200 hover:border-stone-300 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {col.image ? (
                      <img src={col.image} alt="" className="w-10 h-10 rounded-xs object-cover border border-stone-200" />
                    ) : (
                      <div className="w-10 h-10 rounded-xs bg-stone-100 flex items-center justify-center font-serif font-bold text-stone-400">
                        {col.name.charAt(0)}
                      </div>
                    )}
                    <div>
                      <p className="font-serif font-semibold text-charcoal-900 text-sm">{col.name}</p>
                      <p className="text-[10px] text-stone-400">Slug: {col.slug}</p>
                    </div>
                  </div>

                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => {}}
                    className="w-4 h-4 text-champagne-600 rounded-xs focus:ring-champagne-500"
                  />
                </div>
              );
            })}
          </div>
        </div>

        <Button type="submit" variant="gold" size="md" fullWidth disabled={submitting}>
          <Save className="w-4 h-4 mr-1.5" />
          <span>{submitting ? 'Saving...' : 'Save Homepage Featured Collections'}</span>
        </Button>
      </form>
    </div>
  );
};
