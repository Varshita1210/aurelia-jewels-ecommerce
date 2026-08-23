import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Tag,
  Plus,
  Search,
  Edit2,
  Power,
  RefreshCw,
  Percent,
  DollarSign,
  Calendar,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { couponService, CouponItem } from '../../services/couponService';
import { toast } from '../../store/useToastStore';

export const AdminCouponsPage: React.FC = () => {
  const navigate = useNavigate();

  const [coupons, setCoupons] = useState<CouponItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const fetchCoupons = async () => {
    setLoading(true);
    const res = await couponService.getAdminCoupons({ search, status: statusFilter });
    if (res.success && res.data) {
      setCoupons(res.data);
    } else {
      toast.error('Failed to load coupons', res.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCoupons();
  }, [search, statusFilter]);

  const handleDeactivate = async (coupon: CouponItem) => {
    if (!window.confirm(`Deactivate coupon "${coupon.code}"? Existing historical orders will retain their coupon record.`)) return;

    const res = await couponService.deactivateCoupon(coupon.id);
    if (res.success) {
      toast.warning('Coupon Deactivated', `Coupon ${coupon.code} is now inactive.`);
      fetchCoupons();
    } else {
      toast.error('Deactivation failed', res.message);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-charcoal-900 flex items-center gap-2">
            <Tag className="w-6 h-6 text-champagne-700" />
            Promotional Coupons
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Create and manage promotional discount codes, usage caps, and minimum order requirements.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchCoupons}
            className="p-2 text-stone-600 hover:text-charcoal-900 bg-white border border-stone-200 rounded-sm transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <Link to="/admin/coupons/new">
            <Button variant="gold" size="md" className="text-xs">
              <Plus className="w-4 h-4 mr-1.5" />
              <span>Create Coupon</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-sm border border-stone-200 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 absolute left-3 top-3 text-stone-400" />
            <input
              type="text"
              placeholder="Search coupon code or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-xs pl-9 pr-3 py-2 border border-stone-300 rounded-xs focus:outline-none focus:border-champagne-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs p-2 bg-white border border-stone-300 rounded-xs focus:outline-none focus:border-champagne-500 font-medium"
          >
            <option value="all">All Coupon Statuses</option>
            <option value="active">Active Coupons</option>
            <option value="inactive">Inactive Coupons</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-sm border border-stone-200 overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-12 text-center text-xs text-stone-500 flex items-center justify-center gap-2">
            <RefreshCw className="w-4 h-4 animate-spin text-champagne-700" />
            Loading coupons from database...
          </div>
        ) : coupons.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <p className="font-serif text-lg text-charcoal-900">No coupons found</p>
            <p className="text-xs text-stone-500">Click "Create Coupon" to add a new promotional discount.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-stone-700">
              <thead className="bg-stone-50 uppercase text-[10px] tracking-wider text-stone-500 font-semibold border-b border-stone-200">
                <tr>
                  <th className="py-3 px-4">Code</th>
                  <th className="py-3 px-4">Discount</th>
                  <th className="py-3 px-4">Min Order</th>
                  <th className="py-3 px-4">Usage</th>
                  <th className="py-3 px-4">Validity</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 font-medium">
                {coupons.map((c) => (
                  <tr key={c.id} className="hover:bg-stone-50/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-charcoal-900 bg-amber-50 text-amber-900 px-2 py-1 rounded-xs border border-amber-200">
                          {c.code}
                        </span>
                        {c.description && <span className="text-[10px] text-stone-400 truncate max-w-[150px]">{c.description}</span>}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 font-bold text-charcoal-900 font-serif">
                      {c.discountType === 'PERCENTAGE' ? (
                        <span>
                          {c.discountValue}% OFF {c.maximumDiscount ? `(Max ₹${c.maximumDiscount})` : ''}
                        </span>
                      ) : (
                        <span>₹{c.discountValue} OFF</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-stone-600">
                      {c.minimumOrderValue ? `₹${c.minimumOrderValue.toLocaleString()}` : 'No Min'}
                    </td>

                    <td className="py-3.5 px-4 font-mono">
                      {c.usedCount} / {c.usageLimit ? c.usageLimit : '∞'} used
                    </td>

                    <td className="py-3.5 px-4 text-[10px] text-stone-500 space-y-0.5">
                      <p>Start: {new Date(c.startsAt).toLocaleDateString()}</p>
                      <p>Expiry: {c.expiresAt ? new Date(c.expiresAt).toLocaleDateString() : 'Never'}</p>
                    </td>

                    <td className="py-3.5 px-4">
                      {c.isActive ? (
                        <span className="inline-flex items-center gap-1 text-emerald-800 bg-emerald-100 border border-emerald-200 px-2 py-0.5 rounded-xs text-[10px] font-bold uppercase">
                          <CheckCircle2 className="w-3 h-3" /> Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-stone-600 bg-stone-100 border border-stone-200 px-2 py-0.5 rounded-xs text-[10px] font-bold uppercase">
                          <XCircle className="w-3 h-3" /> Inactive
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right space-x-2">
                      <Link
                        to={`/admin/coupons/${c.id}/edit`}
                        className="inline-flex items-center gap-1 text-xs text-stone-600 hover:text-charcoal-900 p-1.5 rounded-xs bg-stone-100 hover:bg-stone-200 font-semibold"
                      >
                        <Edit2 className="w-3.5 h-3.5" /> Edit
                      </Link>

                      {c.isActive && (
                        <button
                          onClick={() => handleDeactivate(c)}
                          className="inline-flex items-center gap-1 text-xs text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 p-1.5 rounded-xs font-semibold"
                          title="Deactivate Coupon"
                        >
                          <Power className="w-3.5 h-3.5" /> Deactivate
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
