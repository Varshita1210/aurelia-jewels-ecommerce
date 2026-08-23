import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  Plus,
  Trash2,
  Image as ImageIcon,
  Sparkles,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { ImageUploader, ImageUploadItem } from '../../components/admin/ImageUploader';
import { adminService } from '../../services/adminService';
import { Category, Collection } from '../../types';
import { toast } from '../../store/useToastStore';

interface VariantItem {
  id?: string;
  name: string;
  value: string;
  sku?: string;
  price?: number;
  stock?: number;
}

export const ProductFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);

  // Form State
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [isCustomSlug, setIsCustomSlug] = useState(false);
  const [shortDescription, setShortDescription] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState<number | ''>('');
  const [compareAtPrice, setCompareAtPrice] = useState<number | ''>('');
  const [sku, setSku] = useState('');
  const [stock, setStock] = useState<number | ''>(10);
  const [material, setMaterial] = useState('18k Yellow Gold');
  const [weight, setWeight] = useState('');
  const [dimensions, setDimensions] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [collectionId, setCollectionId] = useState('');
  const [isPublished, setIsPublished] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isBestseller, setIsBestseller] = useState(false);
  const [isNew, setIsNew] = useState(true);

  // SEO Fields
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');

  // Image Management (Cloudinary Integration)
  const [images, setImages] = useState<ImageUploadItem[]>([]);

  // Variants Management
  const [variants, setVariants] = useState<VariantItem[]>([]);
  const [newVariantValue, setNewVariantValue] = useState('');

  // Load Categories & Collections
  useEffect(() => {
    const loadMetadata = async () => {
      const [catRes, colRes] = await Promise.all([
        adminService.getCategories(),
        adminService.getCollections(),
      ]);
      if (catRes.success && catRes.data) {
        setCategories(catRes.data);
        if (!categoryId && catRes.data.length > 0) {
          setCategoryId(catRes.data[0].id);
        }
      }
      if (colRes.success && colRes.data) {
        setCollections(colRes.data);
      }
    };
    loadMetadata();
  }, []);

  // Auto-generate Slug & SKU from Name in Create mode
  useEffect(() => {
    if (!isEditMode && !isCustomSlug && name) {
      const generatedSlug = name
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
      setSlug(generatedSlug);

      if (!sku) {
        const generatedSku = `AUR-${name.toUpperCase().slice(0, 3)}-${Math.floor(100 + Math.random() * 900)}`;
        setSku(generatedSku);
      }
    }
  }, [name, isEditMode, isCustomSlug]);

  // Fetch Existing Product details if editing
  useEffect(() => {
    if (isEditMode && id) {
      const fetchProduct = async () => {
        setLoading(true);
        const res = await adminService.getProductById(id);
        if (res.success && res.data) {
          const p = res.data;
          setName(p.name);
          setSlug(p.slug);
          setIsCustomSlug(true);
          setShortDescription(p.shortDescription || '');
          setDescription(p.description);
          setPrice(p.price);
          setCompareAtPrice(p.compareAtPrice || '');
          setSku(p.sku);
          setStock(p.stock);
          setMaterial(p.material);
          setWeight(p.weight || '');
          setDimensions(p.dimensions || '');
          setCategoryId(p.categoryId);
          setCollectionId(p.collectionId || '');
          setIsPublished(p.isPublished);
          setIsFeatured(p.isFeatured);
          setIsBestseller(p.isBestseller);
          setIsNew(p.isNew ?? true);
          setImages(
            (p.images || []).map((img: any, idx: number) => ({
              id: img.id,
              url: img.url,
              altText: img.altText || p.name,
              sortOrder: img.sortOrder ?? idx,
              isPrimary: img.isPrimary ?? idx === 0,
              mediaId: img.mediaId,
            }))
          );
          setVariants(p.variants || []);
        } else {
          toast.error('Product not found', res.message);
          navigate('/admin/products');
        }
        setLoading(false);
      };
      fetchProduct();
    }
  }, [id, isEditMode]);

  // Variants handler
  const handleAddVariant = () => {
    if (!newVariantValue.trim()) return;
    const newV: VariantItem = {
      name: 'Size',
      value: newVariantValue.trim(),
      sku: `${sku || 'SKU'}-${newVariantValue.trim().replace(/\s+/g, '')}`,
      price: price ? Number(price) : undefined,
      stock: stock ? Number(stock) : undefined,
    };
    setVariants([...variants, newV]);
    setNewVariantValue('');
  };

  const handleRemoveVariant = (index: number) => {
    setVariants(variants.filter((_, i) => i !== index));
  };

  // Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) return toast.error('Product Title is required');
    if (!price || Number(price) <= 0) return toast.error('Price must be greater than 0');
    if (!sku.trim()) return toast.error('SKU code is required');
    if (!categoryId) return toast.error('Please select a Category');

    const payload = {
      name,
      slug,
      shortDescription,
      description,
      price: Number(price),
      compareAtPrice: compareAtPrice ? Number(compareAtPrice) : null,
      sku,
      stock: Number(stock || 0),
      material,
      weight,
      dimensions,
      categoryId,
      collectionId: collectionId || null,
      isPublished,
      isFeatured,
      isBestseller,
      isNew,
      images: images.map((img, idx) => ({
        url: img.url,
        altText: img.altText || name,
        isPrimary: img.isPrimary,
        sortOrder: idx,
        mediaId: img.mediaId,
      })),
      variants: variants.map((v) => ({
        name: v.name,
        value: v.value,
        sku: v.sku || `${sku}-${v.value}`,
        price: v.price || Number(price),
        stock: v.stock !== undefined ? Number(v.stock) : Number(stock || 0),
      })),
    };

    setSaving(true);
    let res;
    if (isEditMode && id) {
      res = await adminService.updateProduct(id, payload);
    } else {
      res = await adminService.createProduct(payload);
    }

    if (res.success) {
      toast.success(isEditMode ? 'Product updated successfully' : 'Product created successfully');
      navigate('/admin/products');
    } else {
      toast.error('Failed to save product', res.message);
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-stone-500 font-serif">
        Loading product details...
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8 pb-16 animate-fade-in max-w-6xl mx-auto">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-4">
        <div className="flex items-center gap-3">
          <Link
            to="/admin/products"
            className="p-2 bg-white border border-stone-200 rounded-sm text-stone-600 hover:text-charcoal-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-charcoal-900">
              {isEditMode ? `Edit Product: ${name}` : 'Add New Product'}
            </h1>
            <p className="text-xs text-stone-500">
              {isEditMode ? 'Modify catalog details, pricing, Cloudinary images, variants, and stock' : 'Create a new client-manageable jewelry listing with Cloudinary image uploads'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={() => navigate('/admin/products')}
          >
            Cancel
          </Button>
          <Button type="submit" variant="gold" size="md" disabled={saving}>
            <Save className="w-4 h-4 mr-1.5" />
            <span>{saving ? 'Saving...' : isEditMode ? 'Save Changes' : 'Publish Product'}</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Columns: Main Details Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Section 1: Basic Information */}
          <div className="bg-white p-6 rounded-sm border border-stone-200 shadow-xs space-y-4">
            <h3 className="font-serif text-lg font-semibold text-charcoal-900 border-b border-stone-100 pb-2">
              Basic Information
            </h3>

            <div>
              <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                Product Title <span className="text-rose-500">*</span>
              </label>
              <Input
                placeholder="e.g., Aurora Solitaire Diamond Ring"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                  URL Slug
                </label>
                <div className="flex items-center gap-2">
                  <Input
                    placeholder="aurora-solitaire-diamond-ring"
                    value={slug}
                    onChange={(e) => {
                      setSlug(e.target.value);
                      setIsCustomSlug(true);
                    }}
                    className="font-mono text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                  Material
                </label>
                <Input
                  placeholder="e.g., 18k Yellow Gold / Platinum"
                  value={material}
                  onChange={(e) => setMaterial(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                Short Description (Summary)
              </label>
              <Input
                placeholder="Brief 1-2 sentence highlights for shop cards"
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                Full Description <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={5}
                placeholder="Detailed craftsmanship, diamond clarity, karat specifications, and story..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                className="w-full text-xs p-3 border border-stone-300 rounded-xs focus:outline-none focus:border-champagne-500 font-sans"
              />
            </div>
          </div>

          {/* Section 2: Pricing & Inventory */}
          <div className="bg-white p-6 rounded-sm border border-stone-200 shadow-xs space-y-4">
            <h3 className="font-serif text-lg font-semibold text-charcoal-900 border-b border-stone-100 pb-2">
              Pricing & Inventory
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                  Price ($) <span className="text-rose-500">*</span>
                </label>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="1250.00"
                  value={price}
                  onChange={(e) => setPrice(e.target.value ? Number(e.target.value) : '')}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                  Compare-At Price ($)
                </label>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="1500.00"
                  value={compareAtPrice}
                  onChange={(e) => setCompareAtPrice(e.target.value ? Number(e.target.value) : '')}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                  SKU Code <span className="text-rose-500">*</span>
                </label>
                <Input
                  placeholder="AUR-NK-001"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  className="font-mono text-xs"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div>
                <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                  Stock Quantity <span className="text-rose-500">*</span>
                </label>
                <Input
                  type="number"
                  min="0"
                  placeholder="10"
                  value={stock}
                  onChange={(e) => setStock(e.target.value ? Number(e.target.value) : '')}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                  Weight (e.g. 4.2g)
                </label>
                <Input
                  placeholder="4.2 grams"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                  Dimensions (e.g. 18")
                </label>
                <Input
                  placeholder="18 inches"
                  value={dimensions}
                  onChange={(e) => setDimensions(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Section 3: Cloudinary Image Management */}
          <div className="bg-white p-6 rounded-sm border border-stone-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-2">
              <h3 className="font-serif text-lg font-semibold text-charcoal-900 flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-champagne-700" />
                Product Cloudinary Image Gallery
              </h3>
              <span className="text-[10px] uppercase font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-xs border border-emerald-200 font-semibold">
                Cloudinary Storage
              </span>
            </div>

            <ImageUploader
              images={images}
              onChange={setImages}
              maxFiles={10}
              folder="aurelia/products"
            />
          </div>

          {/* Section 4: Variants Management */}
          <div className="bg-white p-6 rounded-sm border border-stone-200 shadow-xs space-y-4">
            <h3 className="font-serif text-lg font-semibold text-charcoal-900 border-b border-stone-100 pb-2">
              Product Variants (Sizes / Colors)
            </h3>

            <div className="flex gap-2">
              <Input
                placeholder="Enter size option (e.g., Size 6, 18-inch, Rose Gold)"
                value={newVariantValue}
                onChange={(e) => setNewVariantValue(e.target.value)}
                className="text-xs"
              />
              <Button type="button" variant="secondary" size="md" onClick={handleAddVariant}>
                <Plus className="w-4 h-4 mr-1" /> Add Variant
              </Button>
            </div>

            {variants.length > 0 && (
              <div className="space-y-2 pt-2">
                {variants.map((v, vIdx) => (
                  <div
                    key={vIdx}
                    className="flex items-center justify-between p-3 bg-stone-50 border border-stone-200 rounded-sm text-xs"
                  >
                    <div>
                      <span className="font-bold text-charcoal-900">{v.name}: {v.value}</span>
                      <span className="text-stone-400 font-mono ml-3">SKU: {v.sku}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveVariant(vIdx)}
                      className="text-stone-400 hover:text-rose-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Column: Category, Collection, Status & SEO */}
        <div className="space-y-6">
          {/* Organization Card */}
          <div className="bg-white p-6 rounded-sm border border-stone-200 shadow-xs space-y-4">
            <h3 className="font-serif text-lg font-semibold text-charcoal-900 border-b border-stone-100 pb-2">
              Organization
            </h3>

            <div>
              <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                Category <span className="text-rose-500">*</span>
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                required
                className="w-full text-xs p-2.5 bg-white border border-stone-300 rounded-xs focus:outline-none focus:border-champagne-500 font-medium"
              >
                <option value="">Select Category...</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                Collection
              </label>
              <select
                value={collectionId}
                onChange={(e) => setCollectionId(e.target.value)}
                className="w-full text-xs p-2.5 bg-white border border-stone-300 rounded-xs focus:outline-none focus:border-champagne-500 font-medium"
              >
                <option value="">None (Standalone Product)</option>
                {collections.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Publication Status & Badges */}
          <div className="bg-white p-6 rounded-sm border border-stone-200 shadow-xs space-y-4">
            <h3 className="font-serif text-lg font-semibold text-charcoal-900 border-b border-stone-100 pb-2">
              Visibility & Badges
            </h3>

            <div className="space-y-3">
              <label className="flex items-center justify-between cursor-pointer p-2 hover:bg-stone-50 rounded-xs">
                <div>
                  <p className="text-xs font-semibold text-charcoal-900">Published Status</p>
                  <p className="text-[10px] text-stone-500">Show on public storefront catalog</p>
                </div>
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="w-4 h-4 accent-champagne-600 rounded-xs"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer p-2 hover:bg-stone-50 rounded-xs">
                <div>
                  <p className="text-xs font-semibold text-charcoal-900">Featured Item</p>
                  <p className="text-[10px] text-stone-500">Showcase on Homepage hero gallery</p>
                </div>
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="w-4 h-4 accent-champagne-600 rounded-xs"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer p-2 hover:bg-stone-50 rounded-xs">
                <div>
                  <p className="text-xs font-semibold text-charcoal-900">Bestseller Badge</p>
                  <p className="text-[10px] text-stone-500">Highlight in top-rated section</p>
                </div>
                <input
                  type="checkbox"
                  checked={isBestseller}
                  onChange={(e) => setIsBestseller(e.target.checked)}
                  className="w-4 h-4 accent-champagne-600 rounded-xs"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer p-2 hover:bg-stone-50 rounded-xs">
                <div>
                  <p className="text-xs font-semibold text-charcoal-900">New Arrival</p>
                  <p className="text-[10px] text-stone-500">Mark with new arrival pill</p>
                </div>
                <input
                  type="checkbox"
                  checked={isNew}
                  onChange={(e) => setIsNew(e.target.checked)}
                  className="w-4 h-4 accent-champagne-600 rounded-xs"
                />
              </label>
            </div>
          </div>

          {/* SEO Details */}
          <div className="bg-white p-6 rounded-sm border border-stone-200 shadow-xs space-y-4">
            <h3 className="font-serif text-lg font-semibold text-charcoal-900 border-b border-stone-100 pb-2">
              Search Engine Optimization (SEO)
            </h3>

            <div>
              <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                Meta Title
              </label>
              <Input
                placeholder={name || 'Aurelia Fine Jewelry'}
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                Meta Description
              </label>
              <textarea
                rows={3}
                placeholder="Google search snippet description..."
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                className="w-full text-xs p-2.5 border border-stone-300 rounded-xs focus:outline-none focus:border-champagne-500"
              />
            </div>
          </div>
        </div>
      </div>
    </form>
  );
};
