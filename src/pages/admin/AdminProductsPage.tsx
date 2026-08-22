import React, { useState } from 'react';
import { Plus, Search, Edit3, Trash2, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { MOCK_PRODUCTS } from '../../data/mockData';

export const AdminProductsPage: React.FC = () => {
  const [products, setProducts] = useState(MOCK_PRODUCTS);
  const [search, setSearch] = useState('');

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.sku.toLowerCase().includes(search.toLowerCase()) ||
    p.categoryName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-charcoal-900">Product Management</h1>
          <p className="text-xs text-stone-500 mt-1">Manage catalog listings, prices, SKU codes, stock levels, and publication status.</p>
        </div>
        <Button variant="gold" size="md">
          <Plus className="w-4 h-4 mr-1.5" />
          <span>Add New Product</span>
        </Button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-sm border border-stone-200 flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Input
            placeholder="Search by title, SKU, or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="text-xs py-2"
          />
        </div>
        <span className="text-xs text-stone-500 font-semibold uppercase">
          Showing {filtered.length} of {products.length} Products
        </span>
      </div>

      {/* Table */}
      <div className="bg-white rounded-sm border border-stone-200 overflow-hidden shadow-xs">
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
              {filtered.map((product) => (
                <tr key={product.id} className="hover:bg-stone-50/80 transition-colors">
                  <td className="py-3 px-4 flex items-center gap-3">
                    <img
                      src={product.images[0]?.url}
                      alt=""
                      className="w-10 h-10 rounded-xs object-cover border border-stone-200"
                    />
                    <div>
                      <p className="font-serif font-semibold text-charcoal-900 text-sm">{product.name}</p>
                      <p className="text-[10px] text-stone-400">{product.material}</p>
                    </div>
                  </td>
                  <td className="py-3 px-4 font-mono text-stone-600">{product.sku}</td>
                  <td className="py-3 px-4">{product.categoryName}</td>
                  <td className="py-3 px-4 font-serif font-bold text-charcoal-900">${product.price.toLocaleString()}</td>
                  <td className="py-3 px-4">
                    <span className={product.stock <= 3 ? 'text-rose-600 font-bold' : 'text-stone-800'}>
                      {product.stock} units
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    {product.isPublished ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 text-[11px] font-semibold">
                        <CheckCircle className="w-3.5 h-3.5" /> Published
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-stone-400 text-[11px]">
                        <XCircle className="w-3.5 h-3.5" /> Draft
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <button className="text-stone-500 hover:text-charcoal-900 p-1" title="Edit">
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button className="text-stone-400 hover:text-rose-600 p-1" title="Delete">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
