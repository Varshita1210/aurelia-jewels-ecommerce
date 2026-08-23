import React, { useState, useEffect } from 'react';
import { Search, AlertTriangle, Boxes, Plus, Minus, Edit2, CheckCircle, RefreshCw } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { adminService, InventoryItem } from '../../services/adminService';
import { toast } from '../../store/useToastStore';

export const AdminInventoryPage: React.FC = () => {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Update Stock Modal State
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [mode, setMode] = useState<'add' | 'remove' | 'set'>('add');
  const [quantity, setQuantity] = useState<number | ''>(5);
  const [reason, setReason] = useState('New shipment delivery');
  const [updating, setUpdating] = useState(false);

  const fetchInventory = async () => {
    setLoading(true);
    const res = await adminService.getInventory(search);
    if (res.success && res.data) {
      setInventory(res.data);
    } else {
      toast.error('Failed to load inventory levels', res.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchInventory();
  }, [search]);

  const handleOpenStockModal = (item: InventoryItem) => {
    setSelectedItem(item);
    setMode('add');
    setQuantity(5);
    setReason('New shipment delivery');
  };

  // Calculate resulting stock for safety check
  let resultingStock = selectedItem ? selectedItem.stock : 0;
  if (selectedItem && quantity !== '') {
    const qtyNum = Number(quantity);
    if (mode === 'add') resultingStock = selectedItem.stock + qtyNum;
    else if (mode === 'remove') resultingStock = selectedItem.stock - qtyNum;
    else if (mode === 'set') resultingStock = qtyNum;
  }

  const isStockInvalid = resultingStock < 0;

  const handleSaveStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;

    if (isStockInvalid) {
      return toast.error('Invalid Inventory Update', `Resulting stock cannot be negative (${resultingStock}). Please correct adjustment quantity.`);
    }

    setUpdating(true);

    const qtyNum = Number(quantity || 0);
    const payload: { adjustment?: number; newStock?: number; reason?: string } = { reason };

    if (mode === 'set') {
      payload.newStock = qtyNum;
    } else if (mode === 'add') {
      payload.adjustment = qtyNum;
    } else if (mode === 'remove') {
      payload.adjustment = -qtyNum;
    }

    const res = await adminService.updateInventoryStock(selectedItem.id, payload);

    if (res.success) {
      toast.success('Stock Level Updated', res.message || `New stock for ${selectedItem.name}: ${resultingStock}`);
      setSelectedItem(null);
      fetchInventory();
    } else {
      toast.error('Stock Update Failed', res.message);
    }
    setUpdating(false);
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-charcoal-900 flex items-center gap-2">
            <Boxes className="w-6 h-6 text-champagne-700" />
            Inventory & Stock Control
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Real-time stock auditing, low-stock threshold warnings, and validated inventory updates.
          </p>
        </div>
        <button
          onClick={fetchInventory}
          className="p-2 text-stone-600 hover:text-charcoal-900 bg-white border border-stone-200 rounded-sm hover:bg-stone-50 transition-colors flex items-center gap-1.5 text-xs font-semibold"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Stock</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-sm border border-stone-200 flex flex-col sm:flex-row gap-4 items-center justify-between shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-stone-400" />
          <Input
            placeholder="Search product by title or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="text-xs pl-9 py-1.5"
          />
        </div>
        <div className="flex items-center gap-4 text-xs font-semibold text-stone-600">
          <span className="flex items-center gap-1.5 text-rose-700 bg-rose-50 px-2.5 py-1 rounded-xs border border-rose-200">
            <AlertTriangle className="w-3.5 h-3.5" />
            {inventory.filter((i) => i.stock <= i.lowStockThreshold).length} Low/Out of Stock
          </span>
          <span>Total Tracked Items: {inventory.length}</span>
        </div>
      </div>

      {/* Main Inventory Table */}
      <div className="bg-white rounded-sm border border-stone-200 overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-12 text-center text-xs text-stone-500">Auditing database inventory levels...</div>
        ) : inventory.length === 0 ? (
          <div className="p-12 text-center text-xs text-stone-500 italic">No inventory records found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-stone-700">
              <thead className="bg-stone-50 uppercase text-[10px] tracking-wider text-stone-500 font-semibold border-b border-stone-200">
                <tr>
                  <th className="py-3 px-4">Product Name</th>
                  <th className="py-3 px-4">SKU</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Price</th>
                  <th className="py-3 px-4">Current Stock</th>
                  <th className="py-3 px-4">Threshold</th>
                  <th className="py-3 px-4">Stock Status</th>
                  <th className="py-3 px-4 text-right">Update Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 font-medium">
                {inventory.map((item) => (
                  <tr key={item.id} className="hover:bg-stone-50/80 transition-colors">
                    <td className="py-3.5 px-4 flex items-center gap-3">
                      {item.image ? (
                        <img src={item.image} alt="" className="w-9 h-9 rounded-xs object-cover border border-stone-200" />
                      ) : (
                        <div className="w-9 h-9 rounded-xs bg-stone-100 border border-stone-200 flex items-center justify-center font-bold text-stone-400">
                          P
                        </div>
                      )}
                      <div>
                        <p className="font-serif font-semibold text-charcoal-900 text-sm">{item.name}</p>
                        <p className="text-[10px] text-stone-400">{item.isPublished ? 'Published' : 'Draft'}</p>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 font-mono text-stone-600">{item.sku}</td>

                    <td className="py-3.5 px-4">{item.categoryName}</td>

                    <td className="py-3.5 px-4 font-serif font-bold text-charcoal-900">
                      ${item.price.toLocaleString()}
                    </td>

                    <td className="py-3.5 px-4">
                      <span className={`text-sm font-bold font-mono ${
                        item.stock === 0 ? 'text-rose-700' : item.stock <= item.lowStockThreshold ? 'text-amber-700' : 'text-emerald-700'
                      }`}>
                        {item.stock}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-stone-500 font-mono">{item.lowStockThreshold} units</td>

                    <td className="py-3.5 px-4">
                      {item.status === 'Out of Stock' ? (
                        <span className="inline-flex items-center gap-1 text-rose-800 bg-rose-100 border border-rose-200 px-2 py-0.5 rounded-xs text-[10px] font-bold uppercase">
                          <AlertTriangle className="w-3 h-3" /> Out of Stock
                        </span>
                      ) : item.status === 'Low Stock' ? (
                        <span className="inline-flex items-center gap-1 text-amber-800 bg-amber-100 border border-amber-200 px-2 py-0.5 rounded-xs text-[10px] font-bold uppercase">
                          <AlertTriangle className="w-3 h-3" /> Low Stock
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-emerald-800 bg-emerald-100 border border-emerald-200 px-2 py-0.5 rounded-xs text-[10px] font-bold uppercase">
                          <CheckCircle className="w-3 h-3" /> Healthy
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleOpenStockModal(item)}
                        className="text-xs"
                      >
                        <Edit2 className="w-3.5 h-3.5 mr-1" /> Adjust Stock
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Stock Adjustment Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 bg-charcoal-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleSaveStock} className="bg-white rounded-sm border border-stone-200 shadow-2xl max-w-md w-full p-6 space-y-4 animate-scale-in">
            <h3 className="font-serif text-xl font-semibold text-charcoal-900 border-b border-stone-100 pb-3">
              Adjust Inventory: {selectedItem.name}
            </h3>

            <div className="p-3 bg-stone-50 border border-stone-200 rounded-sm flex items-center justify-between text-xs">
              <div>
                <p className="text-stone-500 font-mono">SKU: {selectedItem.sku}</p>
                <p className="font-bold text-charcoal-900 mt-0.5">Current Database Stock:</p>
              </div>
              <span className="font-mono text-2xl font-bold text-charcoal-900">{selectedItem.stock}</span>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                  Adjustment Mode
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'add', label: '+ Add Stock', icon: Plus },
                    { id: 'remove', label: '- Remove Stock', icon: Minus },
                    { id: 'set', label: '= Set Stock', icon: Edit2 },
                  ].map((m) => {
                    const Icon = m.icon;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setMode(m.id as any)}
                        className={`
                          py-2 text-xs font-semibold rounded-xs border flex items-center justify-center gap-1 transition-colors
                          ${mode === m.id ? 'bg-charcoal-900 text-ivory-50 border-charcoal-900 shadow-xs' : 'bg-white text-stone-700 border-stone-300 hover:bg-stone-50'}
                        `}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{m.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                  {mode === 'set' ? 'New Total Stock Quantity' : 'Quantity Amount'} <span className="text-rose-500">*</span>
                </label>
                <Input
                  type="number"
                  min="0"
                  placeholder="5"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value !== '' ? Number(e.target.value) : '')}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                  Reason for Adjustment <span className="text-rose-500">*</span>
                </label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full text-xs p-2.5 bg-white border border-stone-300 rounded-xs focus:outline-none focus:border-champagne-500 font-medium"
                >
                  <option value="New shipment delivery">New shipment delivery (+)</option>
                  <option value="Customer return / restock">Customer return / restock (+)</option>
                  <option value="Inventory audit recount">Inventory audit recount (=)</option>
                  <option value="Damaged or lost inventory">Damaged or lost inventory (-)</option>
                  <option value="Showroom display transfer">Showroom display transfer (-)</option>
                </select>
              </div>

              {/* Safety Resulting Stock Display & Warning */}
              <div className={`p-3 rounded-sm border text-xs flex items-center justify-between ${
                isStockInvalid ? 'bg-rose-50 border-rose-300 text-rose-800' : 'bg-emerald-50 border-emerald-300 text-emerald-800'
              }`}>
                <span>Resulting Stock:</span>
                <span className="font-mono text-lg font-bold">
                  {resultingStock} units
                </span>
              </div>

              {isStockInvalid && (
                <p className="text-[11px] text-rose-600 font-semibold leading-tight">
                  ⚠️ Negative stock is forbidden. You cannot remove more items than are currently available.
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-stone-100">
              <Button type="button" variant="outline" size="sm" onClick={() => setSelectedItem(null)}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="gold"
                size="sm"
                disabled={updating || isStockInvalid}
              >
                {updating ? 'Saving...' : 'Confirm Stock Update'}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
