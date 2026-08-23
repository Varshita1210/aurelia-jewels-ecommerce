import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Save, Tag, Percent, DollarSign, AlertCircle } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { couponService, CouponItem } from '../../services/couponService';
import { toast } from '../../store/useToastStore';

export const CouponFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [discountType, setDiscountType] = useState<'PERCENTAGE' | 'FIXED'>('PERCENTAGE');
  const [discountValue, setDiscountValue] = useState<string>('10');
  const [maximumDiscount, setMaximumDiscount] = useState<string>('');
  const [minimumOrderValue, setMinimumOrderValue] = useState<string>('0');
  const [usageLimit, setUsageLimit] = useState<string>('');
  const [perCustomerLimit, setPerCustomerLimit] = useState<string>('1');
  const [startsAt, setStartsAt] = useState<string>(new Date().toISOString().slice(0, 10));
  const [expiresAt, setExpiresAt] = useState<string>('');
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (isEditMode && id) {
      setLoading(true);
      couponService.getCouponById(id).then((res) => {
        if (res.success && res.data) {
          const c = res.data;
          setCode(c.code);
          setDescription(c.description || '');
          setDiscountType(c.discountType);
          setDiscountValue(String(c.discountValue));
          setMaximumDiscount(c.maximumDiscount ? String(c.maximumDiscount) : '');
          setMinimumOrderValue(c.minimumOrderValue ? String(c.minimumOrderValue) : '0');
          setUsageLimit(c.usageLimit ? String(c.usageLimit) : '');
          setPerCustomerLimit(c.perCustomerLimit ? String(c.perCustomerLimit) : '1');
          setStartsAt(c.startsAt ? c.startsAt.slice(0, 10) : new Date().toISOString().slice(0, 10));
          setExpiresAt(c.expiresAt ? c.expiresAt.slice(0, 10) : '');
          setIsActive(c.isActive);
        } else {
          toast.error('Coupon not found', res.message);
          navigate('/admin/coupons');
        }
        setLoading(false);
      });
    }
  }, [id, isEditMode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) {
      toast.error('Coupon code is required');
      return;
    }

    setSubmitting(true);
    const payload: Partial<CouponItem> = {
      code: code.trim().toUpperCase(),
      description: description.trim() || undefined,
      discountType,
      discountValue: Number(discountValue || 0),
      maximumDiscount: maximumDiscount ? Number(maximumDiscount) : undefined,
      minimumOrderValue: minimumOrderValue ? Number(minimumOrderValue) : undefined,
      usageLimit: usageLimit ? Number(usageLimit) : undefined,
      perCustomerLimit: perCustomerLimit ? Number(perCustomerLimit) : undefined,
      startsAt,
      expiresAt: expiresAt || undefined,
      isActive,
    };

    const res = isEditMode && id
      ? await couponService.updateCoupon(id, payload)
      : await couponService.createCoupon(payload);

    if (res.success) {
      toast.success(`Coupon "${payload.code}" ${isEditMode ? 'updated' : 'created'} successfully`);
      navigate('/admin/coupons');
    } else {
      toast.error('Failed to save coupon', res.message);
    }
    setSubmitting(false);
  };

  if (loading) {
    return <div className="p-12 text-center text-xs text-stone-500 font-serif">Loading coupon form...</div>;
  }

  return (
    <div className="space-y-6 animate-fade-in pb-16 max-w-4xl mx-auto">
      {/* Top Bar */}
      <div className="flex items-center justify-between border-b border-stone-200 pb-4">
        <div className="flex items-center gap-3">
          <Link to="/admin/coupons" className="p-2 bg-white border border-stone-200 rounded-sm text-stone-600 hover:text-charcoal-900">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="font-serif text-2xl font-semibold text-charcoal-900 flex items-center gap-2">
              <Tag className="w-6 h-6 text-champagne-700" />
              {isEditMode ? `Edit Coupon "${code}"` : 'Create New Promotional Coupon'}
            </h1>
            <p className="text-xs text-stone-500">Define coupon discount calculations, eligibility thresholds, and usage limits.</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Section */}
        <div className="bg-white p-6 rounded-sm border border-stone-200 shadow-xs space-y-4">
          <h3 className="font-serif text-lg font-semibold text-charcoal-900 border-b border-stone-100 pb-2">
            1. Basic Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                Coupon Code *
              </label>
              <Input
                placeholder="e.g. AURELIA10"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                Internal Description
              </label>
              <Input
                placeholder="e.g. 10% off for festive summer edit"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Discount Section */}
        <div className="bg-white p-6 rounded-sm border border-stone-200 shadow-xs space-y-4">
          <h3 className="font-serif text-lg font-semibold text-charcoal-900 border-b border-stone-100 pb-2">
            2. Discount Rules & Caps
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                Discount Type *
              </label>
              <select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value as any)}
                className="w-full text-xs p-2.5 bg-white border border-stone-300 rounded-xs focus:outline-none focus:border-champagne-500 font-semibold"
              >
                <option value="PERCENTAGE">Percentage (%)</option>
                <option value="FIXED">Fixed Amount (₹)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                Discount Value * {discountType === 'PERCENTAGE' ? '(%)' : '(₹)'}
              </label>
              <Input
                type="number"
                step="0.01"
                placeholder={discountType === 'PERCENTAGE' ? '10' : '500'}
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                required
              />
            </div>

            {discountType === 'PERCENTAGE' && (
              <div>
                <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                  Maximum Discount Cap (₹)
                </label>
                <Input
                  type="number"
                  placeholder="e.g. 1000 (Optional)"
                  value={maximumDiscount}
                  onChange={(e) => setMaximumDiscount(e.target.value)}
                />
                <p className="text-[10px] text-stone-400 mt-1">Prevents huge percentage discounts on large order totals.</p>
              </div>
            )}
          </div>
        </div>

        {/* Conditions & Limits */}
        <div className="bg-white p-6 rounded-sm border border-stone-200 shadow-xs space-y-4">
          <h3 className="font-serif text-lg font-semibold text-charcoal-900 border-b border-stone-100 pb-2">
            3. Order Conditions & Usage Limits
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                Minimum Order Value (₹)
              </label>
              <Input
                type="number"
                placeholder="e.g. 5000"
                value={minimumOrderValue}
                onChange={(e) => setMinimumOrderValue(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                Total Storewide Usage Limit
              </label>
              <Input
                type="number"
                placeholder="e.g. 100 (Leave blank for unlimited)"
                value={usageLimit}
                onChange={(e) => setUsageLimit(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                Per-Customer Limit
              </label>
              <Input
                type="number"
                placeholder="e.g. 1"
                value={perCustomerLimit}
                onChange={(e) => setPerCustomerLimit(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Validity & Active Status */}
        <div className="bg-white p-6 rounded-sm border border-stone-200 shadow-xs space-y-4">
          <h3 className="font-serif text-lg font-semibold text-charcoal-900 border-b border-stone-100 pb-2">
            4. Scheduled Validity & Activation
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                Start Date *
              </label>
              <Input
                type="date"
                value={startsAt}
                onChange={(e) => setStartsAt(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                Expiry Date
              </label>
              <Input
                type="date"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
              />
              <p className="text-[10px] text-stone-400 mt-1">Leave blank for no expiration date.</p>
            </div>

            <div className="flex items-center gap-3 pt-6">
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
                {isActive ? 'Active (Customers can use code)' : 'Inactive'}
              </span>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Link to="/admin/coupons">
            <Button type="button" variant="outline" size="md">
              Cancel
            </Button>
          </Link>
          <Button type="submit" variant="gold" size="md" disabled={submitting}>
            <Save className="w-4 h-4 mr-1.5" />
            <span>{submitting ? 'Saving...' : isEditMode ? 'Update Coupon' : 'Create Coupon'}</span>
          </Button>
        </div>
      </form>
    </div>
  );
};
