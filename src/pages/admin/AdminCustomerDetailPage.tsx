import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  User,
  ShoppingBag,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  DollarSign,
  Calendar,
  Eye,
  RefreshCw,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { adminCustomerService } from '../../services/adminCustomerService';
import { toast } from '../../store/useToastStore';

export const AdminCustomerDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [data, setData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  // Suspension Modal
  const [isSuspensionModalOpen, setIsSuspensionModalOpen] = useState(false);
  const [suspensionReason, setSuspensionReason] = useState('');
  const [suspending, setSuspending] = useState(false);

  const fetchCustomer = async () => {
    if (!id) return;
    setLoading(true);
    const res = await adminCustomerService.getCustomerById(id);
    if (res.success && res.data) {
      setData(res.data);
    } else {
      toast.error('Customer profile not found', res.message);
      navigate('/admin/customers');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCustomer();
  }, [id]);

  const handleToggleSuspension = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !data?.profile) return;

    setSuspending(true);
    const targetState = !data.profile.isSuspended;
    const res = await adminCustomerService.toggleCustomerSuspension(id, targetState, suspensionReason);

    if (res.success) {
      if (targetState) {
        toast.warning('Account Suspended', `Customer ${data.profile.name} is now suspended.`);
      } else {
        toast.success('Account Reactivated', `Customer ${data.profile.name} login access restored.`);
      }
      setIsSuspensionModalOpen(false);
      fetchCustomer();
    } else {
      toast.error('Suspension update failed', res.message);
    }
    setSuspending(false);
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-xs text-stone-500 font-serif">
        Loading customer profile...
      </div>
    );
  }

  if (!data) return null;

  const { profile, stats, orders, addresses } = data;

  return (
    <div className="space-y-8 animate-fade-in pb-16 max-w-6xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-4">
        <div className="flex items-center gap-3">
          <Link
            to="/admin/customers"
            className="p-2 bg-white border border-stone-200 rounded-sm text-stone-600 hover:text-charcoal-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="flex items-center gap-3">
            {profile.avatar ? (
              <img src={profile.avatar} alt="" className="w-12 h-12 rounded-full object-cover border border-stone-300" />
            ) : (
              <div className="w-12 h-12 rounded-full bg-champagne-400 text-charcoal-900 font-bold flex items-center justify-center text-lg font-serif">
                {profile.firstName ? profile.firstName.charAt(0) : 'U'}
              </div>
            )}
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-charcoal-900">
                  {profile.name}
                </h1>
                {profile.isSuspended ? (
                  <span className="inline-flex items-center gap-1 text-rose-800 bg-rose-100 border border-rose-200 px-2 py-0.5 rounded-xs text-[10px] font-bold uppercase">
                    <ShieldAlert className="w-3 h-3" /> Suspended
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-emerald-800 bg-emerald-100 border border-emerald-200 px-2 py-0.5 rounded-xs text-[10px] font-bold uppercase">
                    <ShieldCheck className="w-3 h-3" /> Active
                  </span>
                )}
              </div>
              <p className="text-xs text-stone-500 mt-0.5">
                {profile.email} • {profile.phone || 'No phone recorded'} • Joined {new Date(profile.joinedAt).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>

        <div>
          <Button
            variant={profile.isSuspended ? 'gold' : 'outline'}
            size="sm"
            onClick={() => {
              setSuspensionReason(profile.isSuspended ? 'Reactivating customer access' : 'Suspended by store administrator');
              setIsSuspensionModalOpen(true);
            }}
            className={profile.isSuspended ? '' : 'text-rose-600 border-rose-300 hover:bg-rose-50'}
          >
            {profile.isSuspended ? <ShieldCheck className="w-3.5 h-3.5 mr-1" /> : <ShieldAlert className="w-3.5 h-3.5 mr-1" />}
            <span>{profile.isSuspended ? 'Reactivate Customer' : 'Suspend Customer'}</span>
          </Button>
        </div>
      </div>

      {/* Customer Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-5 bg-white rounded-sm border border-stone-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Total Orders</span>
            <ShoppingBag className="w-4 h-4 text-champagne-700" />
          </div>
          <p className="font-serif text-2xl font-bold text-charcoal-900">{stats.totalOrders}</p>
          <p className="text-[10px] text-stone-400">Completed purchases</p>
        </div>

        <div className="p-5 bg-white rounded-sm border border-stone-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Total Spent</span>
            <DollarSign className="w-4 h-4 text-emerald-700" />
          </div>
          <p className="font-serif text-2xl font-bold text-charcoal-900">
            ₹{stats.totalSpent.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
          <p className="text-[10px] text-stone-400">Lifetime order volume</p>
        </div>

        <div className="p-5 bg-white rounded-sm border border-stone-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Average Order Value</span>
            <DollarSign className="w-4 h-4 text-purple-700" />
          </div>
          <p className="font-serif text-2xl font-bold text-charcoal-900">
            ₹{stats.averageOrderValue.toFixed(2)}
          </p>
          <p className="text-[10px] text-stone-400">AOV per transaction</p>
        </div>

        <div className="p-5 bg-white rounded-sm border border-stone-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Last Order</span>
            <Calendar className="w-4 h-4 text-amber-700" />
          </div>
          <p className="font-serif text-lg font-bold text-charcoal-900 truncate">
            {stats.lastOrderDate ? new Date(stats.lastOrderDate).toLocaleDateString() : 'No orders yet'}
          </p>
          <p className="text-[10px] text-stone-400">Most recent checkout</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Columns: Order History Table */}
        <div className="lg:col-span-2 space-y-4 bg-white p-6 rounded-sm border border-stone-200 shadow-xs">
          <h3 className="font-serif text-xl font-semibold text-charcoal-900 border-b border-stone-100 pb-3 flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-champagne-700" />
            Customer Purchase History ({orders.length})
          </h3>

          {orders.length === 0 ? (
            <p className="text-xs text-stone-500 italic py-6 text-center">
              This customer has not placed any orders yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-stone-700">
                <thead className="bg-stone-50 uppercase text-[10px] tracking-wider text-stone-500 font-semibold border-b border-stone-200">
                  <tr>
                    <th className="py-3 px-3">Order Number</th>
                    <th className="py-3 px-3">Date</th>
                    <th className="py-3 px-3">Total</th>
                    <th className="py-3 px-3">Payment</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 font-medium">
                  {orders.map((ord: any) => (
                    <tr key={ord.id} className="hover:bg-stone-50/80 transition-colors">
                      <td className="py-3 px-3 font-mono font-bold text-charcoal-900">
                        <Link to={`/admin/orders/${ord.id}`} className="hover:text-champagne-700 hover:underline">
                          {ord.orderNumber}
                        </Link>
                      </td>
                      <td className="py-3 px-3 text-stone-500">
                        {new Date(ord.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-3 font-serif font-bold text-charcoal-900">
                        ₹{ord.total.toLocaleString()}
                      </td>
                      <td className="py-3 px-3">
                        <span className={`px-2 py-0.5 text-[10px] font-bold rounded-xs uppercase ${
                          ord.paymentStatus === 'PAID' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {ord.paymentStatus}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <Badge variant={ord.orderStatus === 'Delivered' ? 'stock' : ord.orderStatus === 'Cancelled' ? 'outOfStock' : 'bestseller'}>
                          {ord.orderStatus}
                        </Badge>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <Link to={`/admin/orders/${ord.id}`} className="text-stone-400 hover:text-charcoal-900 p-1 inline-block">
                          <Eye className="w-4 h-4" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right 1 Column: Saved Addresses (View-Only) */}
        <div className="space-y-4 bg-white p-6 rounded-sm border border-stone-200 shadow-xs h-fit">
          <h3 className="font-serif text-xl font-semibold text-charcoal-900 border-b border-stone-100 pb-3 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-champagne-700" />
            Saved Shipping Addresses ({addresses.length})
          </h3>

          <p className="text-[10px] text-stone-400">Addresses are managed by the customer inside their account portal.</p>

          {addresses.length === 0 ? (
            <p className="text-xs text-stone-500 italic py-2">No saved addresses on file.</p>
          ) : (
            <div className="space-y-3">
              {addresses.map((addr: any) => (
                <div key={addr.id} className="p-3 bg-stone-50 border border-stone-200 rounded-sm text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-charcoal-900">{addr.fullName || profile.name}</p>
                    {addr.isDefault && (
                      <span className="text-[9px] bg-champagne-400 text-charcoal-900 px-1.5 py-0.5 font-bold uppercase rounded-xs">
                        Default
                      </span>
                    )}
                  </div>
                  <p className="text-stone-600">{addr.addressLine1 || addr.street}</p>
                  {addr.addressLine2 && <p className="text-stone-600">{addr.addressLine2}</p>}
                  <p className="text-stone-600">{addr.city}, {addr.state} {addr.postalCode}</p>
                  <p className="text-stone-700 font-semibold">{addr.country || 'United States'}</p>
                  <p className="text-[10px] font-mono text-stone-400 pt-0.5">Phone: {addr.phone || profile.phone}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Account Suspension / Reactivation Modal */}
      {isSuspensionModalOpen && (
        <div className="fixed inset-0 z-50 bg-charcoal-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleToggleSuspension} className="bg-white rounded-sm border border-stone-200 shadow-2xl max-w-md w-full p-6 space-y-4 animate-scale-in">
            <div className="flex items-center gap-2 text-rose-600 border-b border-stone-100 pb-3">
              <ShieldAlert className="w-5 h-5" />
              <h3 className="font-serif text-lg font-semibold text-charcoal-900">
                {profile.isSuspended ? `Reactivate ${profile.name}?` : `Suspend ${profile.name}?`}
              </h3>
            </div>

            <p className="text-xs text-stone-600 leading-relaxed">
              {profile.isSuspended ? (
                <>Reactivating this account will restore login permissions for <strong className="text-charcoal-900">{profile.email}</strong>.</>
              ) : (
                <>
                  Suspending this customer account will block all future authentication attempts while preserving order records.
                </>
              )}
            </p>

            <div>
              <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                Audit Reason
              </label>
              <Input
                placeholder="Reason..."
                value={suspensionReason}
                onChange={(e) => setSuspensionReason(e.target.value)}
                required
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsSuspensionModalOpen(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="gold"
                size="sm"
                disabled={suspending}
                className={profile.isSuspended ? '' : 'bg-rose-600 text-white hover:bg-rose-700 border-rose-700'}
              >
                {suspending ? 'Processing...' : profile.isSuspended ? 'Confirm Reactivation' : 'Confirm Suspension'}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
