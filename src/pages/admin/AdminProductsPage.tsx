import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  CheckCircle,
  XCircle,
  Copy,
  Eye,
  Filter,
  RefreshCw,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Star,
  Sparkles,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { adminService } from '../../services/adminService';
import { Product, Category, Collection } from '../../types';
import { toast } from '../../store/useToastStore';

export const AdminProductsPage: React.FC = () => {
  const navigate = useNavigate();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);

  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedCollection, setSelectedCollection] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'published' | 'draft'>('all');
  const [selectedStock, setSelectedStock] = useState<'all' | 'inStock' | 'lowStock' | 'outOfStock'>('all');

  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);

  // Delete modal state
  const [deleteModalProduct, setDeleteModalProduct] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchProducts = async () => {
    setLoading(true);
    const res = await adminService.getProducts({
      search,
      category: selectedCategory,
      collection: selectedCollection,
      status: selectedStatus,
      stockStatus: selectedStock,
      page,
      limit: 15,
    });

    if (res.success && res.data) {
      setProducts(res.data);
      if (res.meta) {
        setTotalProducts(res.meta.total);
        setTotalPages(res.meta.totalPages || 1);
      }
    } else {
      toast.error('Failed to load products', res.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchProducts();
  }, [search, selectedCategory, selectedCollection, selectedStatus, selectedStock, page]);

  useEffect(() => {
    const loadFilters = async () => {
      const [catRes, colRes] = await Promise.all([
        adminService.getCategories(),
        adminService.getCollections(),
      ]);
      if (catRes.success && catRes.data) setCategories(catRes.data);
      if (colRes.success && colRes.data) setCollections(colRes.data);
    };
    loadFilters();
  }, []);

  const handleTogglePublish = async (product: Product) => {
    const newStatus = !product.isPublished;
    const res = await adminService.toggleProductStatus(product.id, { isPublished: newStatus });
    if (res.success) {
      toast.success(newStatus ? `Published "${product.name}"` : `Unpublished "${product.name}" (Draft)`);
      fetchProducts();
    } else {
      toast.error('Status update failed', res.message);
    }
  };

  const handleDuplicate = async (product: Product) => {
    const res = await adminService.duplicateProduct(product.id);
    if (res.success) {
      toast.success(`Duplicated "${product.name}" into a draft copy.`);
      fetchProducts();
    } else {
      toast.error('Duplicate failed', res.message);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteModalProduct) return;
    setDeleting(true);
    const res = await adminService.deleteProduct(deleteModalProduct.id);
    if (res.success) {
      if (res.status === 'archived') {
        toast.warning('Product Archived', res.message || 'Product is associated with existing orders. It has been archived and unpublished.');
      } else {
        toast.success('Product Deleted', 'Product deleted permanently.');
      }
      setDeleteModalProduct(null);
      fetchProducts();
    } else {
      toast.error('Delete failed', res.message);
    }
    setDeleting(false);
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-charcoal-900">
            Product Management
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Manage catalog listings, prices, SKU codes, inventory, variants, and storefront publishing status.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchProducts}
            className="p-2 text-stone-600 hover:text-charcoal-900 bg-white border border-stone-200 rounded-sm hover:bg-stone-50 transition-colors"
            title="Refresh List"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <Link to="/admin/products/new">
            <Button variant="gold" size="md">
              <Plus className="w-4 h-4 mr-1.5" />
              <span>Add New Product</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-sm border border-stone-200 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search Box */}
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 absolute left-3 top-3 text-stone-400" />
            <input
              type="text"
              placeholder="Search by title, SKU, material..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full text-xs pl-9 pr-3 py-2 border border-stone-300 rounded-xs focus:outline-none focus:border-champagne-500"
            />
          </div>

          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              setPage(1);
            }}
            className="text-xs p-2 bg-white border border-stone-300 rounded-xs focus:outline-none focus:border-champagne-500 font-medium"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>

          {/* Publication Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => {
              setSelectedStatus(e.target.value as any);
              setPage(1);
            }}
            className="text-xs p-2 bg-white border border-stone-300 rounded-xs focus:outline-none focus:border-champagne-500 font-medium"
          >
            <option value="all">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft / Unpublished</option>
          </select>

          {/* Stock Level Filter */}
          <select
            value={selectedStock}
            onChange={(e) => {
              setSelectedStock(e.target.value as any);
              setPage(1);
            }}
            className="text-xs p-2 bg-white border border-stone-300 rounded-xs focus:outline-none focus:border-champagne-500 font-medium"
          >
            <option value="all">All Inventory</option>
            <option value="inStock">In Stock (&gt;0)</option>
            <option value="lowStock">Low Stock (1–5)</option>
            <option value="outOfStock">Out of Stock (0)</option>
          </select>
        </div>

        <div className="flex items-center justify-between text-xs text-stone-500 pt-1 font-medium">
          <span>
            Showing {products.length} of {totalProducts} Products
          </span>
          {(search || selectedCategory !== 'all' || selectedStatus !== 'all' || selectedStock !== 'all') && (
            <button
              onClick={() => {
                setSearch('');
                setSelectedCategory('all');
                setSelectedStatus('all');
                setSelectedStock('all');
                setPage(1);
              }}
              className="text-rose-600 hover:underline font-semibold"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Main Product Table */}
      <div className="bg-white rounded-sm border border-stone-200 overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-12 text-center text-xs text-stone-500 flex items-center justify-center gap-2">
            <RefreshCw className="w-4 h-4 animate-spin text-champagne-700" />
            Loading catalog from PostgreSQL...
          </div>
        ) : products.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <p className="font-serif text-lg text-charcoal-900">No matching products found</p>
            <p className="text-xs text-stone-500">Try adjusting your search queries or filter dropdowns.</p>
            <Link to="/admin/products/new">
              <Button variant="gold" size="sm" className="mt-2">
                <Plus className="w-3.5 h-3.5 mr-1" /> Add Product
              </Button>
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-stone-700">
              <thead className="bg-stone-50 uppercase text-[10px] tracking-wider text-stone-500 font-semibold border-b border-stone-200">
                <tr>
                  <th className="py-3 px-4">Item</th>
                  <th className="py-3 px-4">SKU</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Price</th>
                  <th className="py-3 px-4">Stock</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 font-medium">
                {products.map((product) => {
                  const primaryImg = product.images?.[0]?.url;
                  return (
                    <tr key={product.id} className="hover:bg-stone-50/80 transition-colors">
                      <td className="py-3.5 px-4 flex items-center gap-3">
                        {primaryImg ? (
                          <img
                            src={primaryImg}
                            alt=""
                            className="w-10 h-10 rounded-xs object-cover border border-stone-200 flex-shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-xs bg-stone-100 border border-stone-200 flex items-center justify-center text-stone-400 font-bold">
                            P
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="font-serif font-semibold text-charcoal-900 text-sm truncate">
                              {product.name}
                            </p>
                            {product.isFeatured && (
                              <span title="Featured Product">
                                <Star className="w-3 h-3 text-amber-500 fill-amber-500 flex-shrink-0" />
                              </span>
                            )}
                            {product.isBestseller && (
                              <span title="Bestseller">
                                <Sparkles className="w-3 h-3 text-champagne-600 flex-shrink-0" />
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-stone-400 truncate">{product.material}</p>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 font-mono text-stone-600 text-xs">{product.sku}</td>

                      <td className="py-3.5 px-4">{product.categoryName || 'Unassigned'}</td>

                      <td className="py-3.5 px-4">
                        <p className="font-serif font-bold text-charcoal-900">${product.price.toLocaleString()}</p>
                        {product.compareAtPrice && (
                          <p className="text-[10px] text-stone-400 line-through">${product.compareAtPrice.toLocaleString()}</p>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        {product.stock === 0 ? (
                          <span className="text-rose-700 bg-rose-50 px-2 py-0.5 rounded-xs font-bold text-[10px] border border-rose-200">
                            Out of Stock (0)
                          </span>
                        ) : product.stock <= 5 ? (
                          <span className="text-amber-700 bg-amber-50 px-2 py-0.5 rounded-xs font-bold text-[10px] border border-amber-200">
                            Low Stock ({product.stock})
                          </span>
                        ) : (
                          <span className="text-emerald-700 font-bold text-xs">{product.stock} units</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <button
                          onClick={() => handleTogglePublish(product)}
                          className="focus:outline-none"
                          title="Click to toggle published status"
                        >
                          {product.isPublished ? (
                            <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-xs text-[11px] font-semibold">
                              <CheckCircle className="w-3 h-3" /> Published
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-stone-500 bg-stone-100 border border-stone-200 px-2 py-0.5 rounded-xs text-[11px] font-semibold">
                              <XCircle className="w-3 h-3" /> Draft
                            </span>
                          )}
                        </button>
                      </td>

                      <td className="py-3.5 px-4 text-right space-x-1.5">
                        <Link
                          to={`/product/${product.slug || product.id}`}
                          target="_blank"
                          className="text-stone-400 hover:text-charcoal-900 p-1 inline-block"
                          title="View on Storefront"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        <Link
                          to={`/admin/products/${product.id}/edit`}
                          className="text-stone-500 hover:text-charcoal-900 p-1 inline-block"
                          title="Edit Product"
                        >
                          <Edit3 className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => handleDuplicate(product)}
                          className="text-stone-500 hover:text-champagne-800 p-1 inline-block"
                          title="Duplicate as Draft"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteModalProduct(product)}
                          className="text-stone-400 hover:text-rose-600 p-1 inline-block"
                          title="Delete / Archive Product"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Bar */}
        {totalPages > 1 && (
          <div className="bg-stone-50 p-4 border-t border-stone-200 flex items-center justify-between text-xs text-stone-600">
            <span>
              Page {page} of {totalPages}
            </span>
            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="px-3 py-1.5 bg-white border border-stone-300 rounded-xs hover:bg-stone-100 disabled:opacity-50 flex items-center gap-1 font-medium"
              >
                <ChevronLeft className="w-3.5 h-3.5" /> Previous
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
                className="px-3 py-1.5 bg-white border border-stone-300 rounded-xs hover:bg-stone-100 disabled:opacity-50 flex items-center gap-1 font-medium"
              >
                Next <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteModalProduct && (
        <div className="fixed inset-0 z-50 bg-charcoal-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-sm border border-stone-200 shadow-2xl max-w-md w-full p-6 space-y-4 animate-scale-in">
            <div className="flex items-center gap-3 text-rose-600 border-b border-stone-100 pb-3">
              <AlertTriangle className="w-6 h-6" />
              <h3 className="font-serif text-lg font-bold text-charcoal-900">
                Delete "{deleteModalProduct.name}"?
              </h3>
            </div>

            <p className="text-xs text-stone-600 leading-relaxed">
              Are you sure you want to remove <strong className="text-charcoal-900">{deleteModalProduct.name}</strong> (SKU: {deleteModalProduct.sku})?
            </p>

            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xs text-[11px] text-amber-800 space-y-1">
              <p className="font-bold">Historical Orders Protection:</p>
              <p>
                If this product is referenced by existing customer orders, the system will automatically <strong>archive and unpublish</strong> it instead of hard deleting, so historical customer receipts remain intact.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setDeleteModalProduct(null)}
                disabled={deleting}
              >
                Cancel
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={handleDeleteConfirm}
                disabled={deleting}
                className="bg-rose-600 text-white hover:bg-rose-700 border-rose-700"
              >
                {deleting ? 'Processing...' : 'Confirm Delete / Archive'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
