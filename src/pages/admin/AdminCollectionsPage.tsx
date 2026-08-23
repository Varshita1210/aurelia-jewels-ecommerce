import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit3, Trash2, CheckCircle, XCircle, Boxes, RefreshCw } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { ImageUploader } from '../../components/admin/ImageUploader';
import { adminService } from '../../services/adminService';
import { Collection } from '../../types';
import { toast } from '../../store/useToastStore';

export const AdminCollectionsPage: React.FC = () => {
  const [collections, setCollections] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCollection, setEditingCollection] = useState<any | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [bannerImage, setBannerImage] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchCollections = async () => {
    setLoading(true);
    const res = await adminService.getCollections();
    if (res.success && res.data) {
      setCollections(res.data);
    } else {
      toast.error('Failed to load collections', res.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCollections();
  }, []);

  const handleOpenModal = (col?: any) => {
    if (col) {
      setEditingCollection(col);
      setName(col.name);
      setSlug(col.slug);
      setDescription(col.description || '');
      setImage(col.image || '');
      setBannerImage(col.bannerImage || '');
      setIsActive(col.isActive ?? true);
    } else {
      setEditingCollection(null);
      setName('');
      setSlug('');
      setDescription('');
      setImage('');
      setBannerImage('');
      setIsActive(true);
    }
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return toast.error('Collection name is required');

    setSubmitting(true);
    const payload = { name, slug, description, image, bannerImage, isActive };

    let res;
    if (editingCollection) {
      res = await adminService.updateCollection(editingCollection.id, payload);
    } else {
      res = await adminService.createCollection(payload);
    }

    if (res.success) {
      toast.success(editingCollection ? 'Collection updated' : 'Collection created successfully');
      setIsModalOpen(false);
      fetchCollections();
    } else {
      toast.error('Operation failed', res.message);
    }
    setSubmitting(false);
  };

  const handleDelete = async (col: any) => {
    if (window.confirm(`Delete collection "${col.name}"? Products will become standalone items.`)) {
      const res = await adminService.deleteCollection(col.id);
      if (res.success) {
        toast.success(`Collection "${col.name}" deleted.`);
        fetchCollections();
      } else {
        toast.error('Could not delete collection', res.message);
      }
    }
  };

  const filtered = collections.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.slug.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-charcoal-900 flex items-center gap-2">
            <Boxes className="w-6 h-6 text-champagne-700" />
            Collection Management
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Curate thematic collections with Cloudinary cover imagery (Everyday Essentials, Bridal Collection, Minimal, Festive, Gift Guides).
          </p>
        </div>
        <Button variant="gold" size="md" onClick={() => handleOpenModal()}>
          <Plus className="w-4 h-4 mr-1.5" />
          <span>Add New Collection</span>
        </Button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-sm border border-stone-200 flex items-center justify-between">
        <div className="relative w-72">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-stone-400" />
          <Input
            placeholder="Search collections..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="text-xs pl-9 py-1.5"
          />
        </div>
        <span className="text-xs text-stone-500 font-medium">
          Total Collections: {filtered.length}
        </span>
      </div>

      {/* Table */}
      <div className="bg-white rounded-sm border border-stone-200 overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-12 text-center text-xs text-stone-500">Loading collections...</div>
        ) : (
          <table className="w-full text-left text-xs text-stone-700">
            <thead className="bg-stone-50 uppercase text-[10px] tracking-wider text-stone-500 font-semibold border-b border-stone-200">
              <tr>
                <th className="py-3 px-4">Collection</th>
                <th className="py-3 px-4">Slug</th>
                <th className="py-3 px-4">Description</th>
                <th className="py-3 px-4">Products</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 font-medium">
              {filtered.map((col) => (
                <tr key={col.id} className="hover:bg-stone-50/80 transition-colors">
                  <td className="py-3.5 px-4 flex items-center gap-3">
                    {col.image || col.bannerImage ? (
                      <img src={col.image || col.bannerImage} alt="" className="w-10 h-10 rounded-xs object-cover border border-stone-200" />
                    ) : (
                      <div className="w-10 h-10 rounded-xs bg-stone-100 border border-stone-200 flex items-center justify-center font-bold text-stone-400">
                        C
                      </div>
                    )}
                    <span className="font-serif font-semibold text-charcoal-900 text-sm">{col.name}</span>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-stone-500">{col.slug}</td>
                  <td className="py-3.5 px-4 text-stone-500 max-w-xs truncate">{col.description || '—'}</td>
                  <td className="py-3.5 px-4 font-bold text-charcoal-900">
                    {col._count?.products !== undefined ? col._count.products : 0} items
                  </td>
                  <td className="py-3.5 px-4">
                    {col.isActive ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-xs text-[10px] font-semibold border border-emerald-200">
                        <CheckCircle className="w-3 h-3" /> Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-stone-400 bg-stone-100 px-2 py-0.5 rounded-xs text-[10px] border border-stone-200">
                        <XCircle className="w-3 h-3" /> Draft
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-right space-x-2">
                    <button
                      onClick={() => handleOpenModal(col)}
                      className="text-stone-500 hover:text-charcoal-900 p-1"
                      title="Edit Collection"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(col)}
                      className="text-stone-400 hover:text-rose-600 p-1"
                      title="Delete Collection"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-charcoal-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleSave} className="bg-white rounded-sm border border-stone-200 shadow-2xl max-w-lg w-full p-6 space-y-4 animate-scale-in">
            <h3 className="font-serif text-xl font-semibold text-charcoal-900 border-b border-stone-100 pb-3">
              {editingCollection ? `Edit Collection: ${editingCollection.name}` : 'Create New Collection'}
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                  Collection Name <span className="text-rose-500">*</span>
                </label>
                <Input
                  placeholder="e.g., Everyday Fine Gold"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (!editingCollection) {
                      setSlug(e.target.value.toLowerCase().trim().replace(/[\s_-]+/g, '-'));
                    }
                  }}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                  URL Slug
                </label>
                <Input
                  placeholder="everyday-fine-gold"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="font-mono text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                  Collection Cover Image (Cloudinary)
                </label>
                <ImageUploader
                  singleMode={true}
                  maxFiles={1}
                  folder="aurelia/collections"
                  images={image ? [{ url: image, sortOrder: 0, isPrimary: true }] : []}
                  onChange={(imgs) => setImage(imgs[0]?.url || '')}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Collection theme story..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full text-xs p-2.5 border border-stone-300 rounded-xs focus:outline-none focus:border-champagne-500"
                />
              </div>

              <label className="flex items-center gap-2 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 accent-champagne-600 rounded-xs"
                />
                <span className="text-xs font-semibold text-charcoal-900">Collection Active</span>
              </label>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-stone-100">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="gold" size="sm" disabled={submitting}>
                {submitting ? 'Saving...' : editingCollection ? 'Save Changes' : 'Create Collection'}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
