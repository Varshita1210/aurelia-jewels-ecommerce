import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Users,
  Search,
  Eye,
  ShieldAlert,
  ShieldCheck,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Filter,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { adminCustomerService, AdminCustomerItem } from '../../services/adminCustomerService';
import { toast } from '../../store/useToastStore';

export const AdminCustomersPage: React.FC = () => {
  const navigate = useNavigate();

  const [customers, setCustomers] = useState<AdminCustomerItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'suspended'>('all');
  const [activityFilter, setActivityFilter] = useState<'all' | 'hasOrders' | 'noOrders' | 'highValue'>('all');

  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCustomers, setTotalCustomers] = useState(0);

  // Suspension Modal State
  const [suspensionModalCustomer, setSuspensionModalCustomer] = useState<AdminCustomerItem | null>(null);
  const [suspensionReason, setSuspensionReason] = useState('Suspended by store administrator');
  const [suspending, setSuspending] = useState(false);

  const fetchCustomers = async () => {
    setLoading(true);
    const res = await adminCustomerService.getCustomers({
      search,
      status: statusFilter,
      activity: activityFilter,
      page,
      limit: 15,
    });

    if (res.success && res.data) {
      setCustomers(res.data);
      if (res.meta) {
        setTotalCustomers(res.meta.total);
        setTotalPages(res.meta.totalPages || 1);
      }
    } else {
      toast.error('Failed to load customer records', res.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCustomers();
  }, [search, statusFilter, activityFilter, page]);

  const handleToggleSuspensionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!suspensionModalCustomer) return;

    setSuspending(true);
    const targetState = !suspensionModalCustomer.isSuspended;
    const res = await adminCustomerService.toggleCustomerSuspension(
      suspensionModalCustomer.id,
      targetState,
      suspensionReason
    );

    if (res.success) {
      if (targetState) {
        toast.warning('Account Suspended', `Customer ${suspensionModalCustomer.name} has been suspended.`);
      } else {
        toast.success('Account Reactivated', `Customer ${suspensionModalCustomer.name} login access restored.`);
      }
      setSuspensionModalCustomer(null);
      fetchCustomers();
    } else {
      toast.error('Operation failed', res.message);
    }
    setSuspending(false);
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-charcoal-900 flex items-center gap-2">
            <Users className="w-6 h-6 text-champagne-700" />
            Customer Database
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Registered customer accounts, purchasing history, total spent statistics, and account status controls.
          </p>
        </div>
        <button
          onClick={fetchCustomers}
          className="p-2 text-stone-600 hover:text-charcoal-900 bg-white border border-stone-200 rounded-sm hover:bg-stone-50 transition-colors flex items-center gap-1.5 text-xs font-semibold"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Database</span>
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-sm border border-stone-200 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search Box */}
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 absolute left-3 top-3 text-stone-400" />
            <input
              type="text"
              placeholder="Search customer by Name, Email, or Phone..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full text-xs pl-9 pr-3 py-2 border border-stone-300 rounded-xs focus:outline-none focus:border-champagne-500"
            />
          </div>

          {/* Account Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as any);
              setPage(1);
            }}
            className="text-xs p-2 bg-white border border-stone-300 rounded-xs focus:outline-none focus:border-champagne-500 font-medium"
          >
            <option value="all">All Account Statuses</option>
            <option value="active">Active Accounts</option>
            <option value="suspended">Suspended Accounts</option>
          </select>

          {/* Activity Filter */}
          <select
            value={activityFilter}
            onChange={(e) => {
              setActivityFilter(e.target.value as any);
              setPage(1);
            }}
            className="text-xs p-2 bg-white border border-stone-300 rounded-xs focus:outline-none focus:border-champagne-500 font-medium"
          >
            <option value="all">All Purchasing Activity</option>
            <option value="hasOrders">With Orders (&gt;0)</option>
            <option value="noOrders">No Orders (0)</option>
            <option value="highValue">High-Value (≥₹1,000)</option>
          </select>
        </div>

        <div className="flex items-center justify-between text-xs text-stone-500 pt-1 font-medium">
          <span>Showing {customers.length} of {totalCustomers} Registered Customers</span>
          {(search || statusFilter !== 'all' || activityFilter !== 'all') && (
            <button
              onClick={() => {
                setSearch('');
                setStatusFilter('all');
                setActivityFilter('all');
                setPage(1);
              }}
              className="text-rose-600 hover:underline font-semibold"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-sm border border-stone-200 overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-12 text-center text-xs text-stone-500 flex items-center justify-center gap-2">
            <RefreshCw className="w-4 h-4 animate-spin text-champagne-700" />
            Loading customer accounts from PostgreSQL...
          </div>
        ) : customers.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <p className="font-serif text-lg text-charcoal-900">No matching customers found</p>
            <p className="text-xs text-stone-500">Try adjusting your search terms or filter selection.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-stone-700">
              <thead className="bg-stone-50 uppercase text-[10px] tracking-wider text-stone-500 font-semibold border-b border-stone-200">
                <tr>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Contact</th>
                  <th className="py-3 px-4">Orders</th>
                  <th className="py-3 px-4">Total Spent</th>
                  <th className="py-3 px-4">Joined</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 font-medium">
                {customers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-stone-50/80 transition-colors">
                    <td className="py-3.5 px-4 flex items-center gap-3">
                      {customer.avatar ? (
                        <img
                          src={customer.avatar}
                          alt=""
                          className="w-9 h-9 rounded-full object-cover border border-stone-200"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-champagne-400 text-charcoal-900 font-bold flex items-center justify-center text-xs">
                          {customer.firstName ? customer.firstName.charAt(0) : 'U'}
                        </div>
                      )}
                      <div>
                        <Link
                          to={`/admin/customers/${customer.id}`}
                          className="font-serif font-semibold text-charcoal-900 text-sm hover:text-champagne-700 hover:underline"
                        >
                          {customer.name}
                        </Link>
                        <p className="text-[10px] text-stone-400">ID: {customer.id.slice(0, 8)}</p>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <p className="text-charcoal-900">{customer.email}</p>
                      <p className="text-[10px] text-stone-400 font-mono">{customer.phone || 'No phone'}</p>
                    </td>

                    <td className="py-3.5 px-4 font-mono font-bold text-stone-700">
                      {customer.orderCount} order{customer.orderCount === 1 ? '' : 's'}
                    </td>

                    <td className="py-3.5 px-4 font-serif font-bold text-charcoal-900">
                      ₹{customer.totalSpent.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>

                    <td className="py-3.5 px-4 text-stone-500">
                      {new Date(customer.joinedAt).toLocaleDateString()}
                    </td>

                    <td className="py-3.5 px-4">
                      {customer.isSuspended ? (
                        <span className="inline-flex items-center gap-1 text-rose-800 bg-rose-100 border border-rose-200 px-2 py-0.5 rounded-xs text-[10px] font-bold uppercase">
                          <ShieldAlert className="w-3 h-3" /> Suspended
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-emerald-800 bg-emerald-100 border border-emerald-200 px-2 py-0.5 rounded-xs text-[10px] font-bold uppercase">
                          <ShieldCheck className="w-3 h-3" /> Active
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right space-x-2">
                      <Link
                        to={`/admin/customers/${customer.id}`}
                        className="inline-flex items-center gap-1 text-xs text-stone-600 hover:text-charcoal-900 p-1.5 rounded-xs bg-stone-100 hover:bg-stone-200 font-semibold"
                        title="View Customer Profile & Order History"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Profile</span>
                      </Link>

                      <button
                        onClick={() => {
                          setSuspensionModalCustomer(customer);
                          setSuspensionReason(customer.isSuspended ? 'Reactivating customer access' : 'Suspended by store administrator');
                        }}
                        className={`inline-flex items-center gap-1 text-xs p-1.5 rounded-xs font-semibold transition-colors ${
                          customer.isSuspended
                            ? 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200'
                            : 'text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200'
                        }`}
                        title={customer.isSuspended ? 'Reactivate Account' : 'Suspend Account'}
                      >
                        {customer.isSuspended ? <ShieldCheck className="w-3.5 h-3.5" /> : <ShieldAlert className="w-3.5 h-3.5" />}
                        <span>{customer.isSuspended ? 'Reactivate' : 'Suspend'}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Bar */}
        {totalPages > 1 && (
          <div className="bg-stone-50 p-4 border-t border-stone-200 flex items-center justify-between text-xs text-stone-600">
            <span>Page {page} of {totalPages}</span>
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

      {/* Account Suspension / Reactivation Modal */}
      {suspensionModalCustomer && (
        <div className="fixed inset-0 z-50 bg-charcoal-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleToggleSuspensionSubmit} className="bg-white rounded-sm border border-stone-200 shadow-2xl max-w-md w-full p-6 space-y-4 animate-scale-in">
            <div className="flex items-center gap-2 text-rose-600 border-b border-stone-100 pb-3">
              <ShieldAlert className="w-5 h-5" />
              <h3 className="font-serif text-lg font-semibold text-charcoal-900">
                {suspensionModalCustomer.isSuspended ? `Reactivate "${suspensionModalCustomer.name}"?` : `Suspend "${suspensionModalCustomer.name}"?`}
              </h3>
            </div>

            <p className="text-xs text-stone-600 leading-relaxed">
              {suspensionModalCustomer.isSuspended ? (
                <>Reactivating this account will restore login access for <strong className="text-charcoal-900">{suspensionModalCustomer.email}</strong>.</>
              ) : (
                <>
                  Suspending this customer will block future authentication and login attempts while safely preserving all historical purchase orders and address records.
                </>
              )}
            </p>

            <div>
              <label className="block text-xs font-semibold uppercase text-stone-700 mb-1">
                Audit Reason
              </label>
              <Input
                placeholder="Reason for suspension or reactivation..."
                value={suspensionReason}
                onChange={(e) => setSuspensionReason(e.target.value)}
                required
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3">
              <Button type="button" variant="outline" size="sm" onClick={() => setSuspensionModalCustomer(null)}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="gold"
                size="sm"
                disabled={suspending}
                className={suspensionModalCustomer.isSuspended ? '' : 'bg-rose-600 text-white hover:bg-rose-700 border-rose-700'}
              >
                {suspending ? 'Processing...' : suspensionModalCustomer.isSuspended ? 'Confirm Reactivation' : 'Confirm Suspension'}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
