import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit3, Trash2, CheckCircle, XCircle, FolderTree, RefreshCw } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { ImageUploader } from '../../components/admin/ImageUploader';
import { adminService } from '../../services/adminService';
import { Category } from '../../types';
import { toast } from '../../store/useToastStore';

export const AdminCategoriesPage: React.FC = () => {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<any | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchCategories = async () => {
    setLoading(true);
    const res = await adminService.getCategories();
    if (res.success && res.data) {
      setCategories(res.data);
    } else {
      toast.error('Failed to load categories', res.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleOpenModal = (cat?: any) => {
    if (cat) {
      setEditingCategory(cat);
      setName(cat.name);
      setSlug(cat.slug);
      setDescription(cat.description || '');
      setImage(cat.image || '');
      setIsActive(cat.isActive ?? true);
    } else {
      setEditingCategory(null);
      setName('');
      setSlug('');
      setDescription('');
      setImage('');
      setIsActive(true);
    }
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return toast.error('Category name is required');

    setSubmitting(true);
    const payload = { name, slug, description, image, isActive };

    let res;
    if (editingCategory) {
      res = await adminService.updateCategory(editingCategory.id, payload);
    } else {
      res = await adminService.createCategory(payload);
    }

    if (res.success) {
      toast.success(editingCategory ? 'Category updated' : 'Category created successfully');
      setIsModalOpen(false);
      fetchCategories();
    } else {
      toast.error('Operation failed', res.message);
    }
    setSubmitting(false);
  };

  const handleDelete = async (cat: any) => {
    if (window.confirm(`Delete category "${cat.name}"?`)) {
      const res = await adminService.deleteCategory(cat.id);
      if (res.success) {
        toast.success(`Category "${cat.name}" deleted.`);
        fetchCategories();
      } else {
        toast.error('Could not delete category', res.message);
      }
    }
  };

  const filtered = categories.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.slug.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-charcoal-900 flex items-center gap-2">
            <FolderTree className="w-6 h-6 text-champagne-700" />
            Category Management
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Organize jewelry catalog categories with Cloudinary cover images (Necklaces, Rings, Earrings, Bracelets, Fine Gifts).
          </p>
        </div>
        <Button variant="gold" size="md" onClick={() => handleOpenModal()}>
          <Plus className="w-4 h-4 mr-1.5" />
          <span>Add New Category</span>
        </Button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-sm border border-stone-200 flex items-center justify-between">
        <div className="relative w-72">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-stone-400" />
          <Input
            placeholder="Search categories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="text-xs pl-9 py-1.5"
          />
        </div>
        <span className="text-xs text-stone-500 font-medium">
          Total Categories: {filtered.length}
        </span>
      </div>

      {/* Table */}
      <div className="bg-white rounded-sm border border-stone-200 overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-12 text-center text-xs text-stone-500">Loading categories...</div>
        ) : (
          <table className="w-full text-left text-xs text-stone-700">
            <thead className="bg-stone-50 uppercase text-[10px] tracking-wider text-stone-500 font-semibold border-b border-stone-200">
              <tr>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Slug</th>
                <th className="py-3 px-4">Description</th>
                <th className="py-3 px-4">Products</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 font-medium">
              {filtered.map((cat) => (
                <tr key={cat.id} className="hover:bg-stone-50/80 transition-colors">
                  <td className="py-3.5 px-4 flex items-center gap-3">
                    {cat.image ? (
                      <img src={cat.image} alt="" className="w-9 h-9 rounded-xs object-cover border border-stone-200" />
                    ) : (
                      <div className="w-9 h-9 rounded-xs bg-stone-100 border border-stone-200 flex items-center justify-center font-bold text-stone-400">
                        C
                      </div>
                    )}
                    <span className="font-serif font-semibold text-charcoal-900 text-sm">{cat.name}</span>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-stone-500">{cat.slug}</td>
                  <td className="py-3.5 px-4 text-stone-500 max-w-xs truncate">{cat.description || '—'}</td>
                  <td className="py-3.5 px-4 font-bold text-charcoal-900">
                    {cat._count?.products !== undefined ? cat._count.products : 0} items
                  </td>
                  <td className="py-3.5 px-4">
                    {cat.isActive ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-xs text-[10px] font-semibold border border-emerald-200">
                        <CheckCircle className="w-3 h-3" /> Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-stone-400 bg-stone-100 px-2 py-0.5 rounded-xs text-[10px] border border-stone-200">
                        <XCircle className="w-3 h-3" /> Inactive
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-right space-x-2">
                    <button
                      onClick={() => handleOpenModal(cat)}
                      className="text-stone-500 hover:text-charcoal-900 p-1"
                      title="Edit Category"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(cat)}
                      className="text-stone-400 hover:text-rose-600 p-1"
                      title="Delete Category"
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
              {editingCategory ? `Edit Category: ${editingCategory.name}` : 'Create New Category'}
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                  Category Name <span className="text-rose-500">*</span>
                </label>
                <Input
                  placeholder="e.g., Diamond Necklaces"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (!editingCategory) {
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
                  placeholder="diamond-necklaces"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="font-mono text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                  Category Cover Image (Cloudinary)
                </label>
                <ImageUploader
                  singleMode={true}
                  maxFiles={1}
                  folder="aurelia/categories"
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
                  placeholder="Category overview..."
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
                <span className="text-xs font-semibold text-charcoal-900">Category Active</span>
              </label>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-stone-100">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="gold" size="sm" disabled={submitting}>
                {submitting ? 'Saving...' : editingCategory ? 'Save Changes' : 'Create Category'}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
