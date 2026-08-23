import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Eye,
  Download,
  RefreshCw,
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
  Filter,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { adminOrderService, AdminOrderItem } from '../../services/adminOrderService';
import { toast } from '../../store/useToastStore';

export const AdminOrdersPage: React.FC = () => {
  const navigate = useNavigate();

  const [orders, setOrders] = useState<AdminOrderItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filters
  const [search, setSearch] = useState('');
  const [orderStatus, setOrderStatus] = useState('all');
  const [paymentStatus, setPaymentStatus] = useState('all');
  const [deliveryMethod, setDeliveryMethod] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');

  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalOrders, setTotalOrders] = useState(0);

  const fetchOrders = async () => {
    setLoading(true);
    const res = await adminOrderService.getOrders({
      search,
      orderStatus,
      paymentStatus,
      deliveryMethod,
      dateFilter,
      page,
      limit: 15,
    });

    if (res.success && res.data) {
      setOrders(res.data);
      if (res.meta) {
        setTotalOrders(res.meta.total);
        setTotalPages(res.meta.totalPages || 1);
      }
    } else {
      toast.error('Failed to load orders', res.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchOrders();
  }, [search, orderStatus, paymentStatus, deliveryMethod, dateFilter, page]);

  const handleExportCsv = async () => {
    toast.info('Generating CSV Export...');
    await adminOrderService.downloadOrdersCsv();
    toast.success('Orders CSV exported');
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-charcoal-900 flex items-center gap-2">
            <ShoppingBag className="w-6 h-6 text-champagne-700" />
            Order Management
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Track customer orders, process fulfillment status, manage payments, and export CSV receipts.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchOrders}
            className="p-2 text-stone-600 hover:text-charcoal-900 bg-white border border-stone-200 rounded-sm hover:bg-stone-50 transition-colors"
            title="Refresh Orders"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <Button variant="secondary" size="md" onClick={handleExportCsv} className="text-xs">
            <Download className="w-4 h-4 mr-1.5" />
            <span>Export CSV</span>
          </Button>
        </div>
      </div>

      {/* Search & Multi-Filter Bar */}
      <div className="bg-white p-4 rounded-sm border border-stone-200 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search Input */}
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 absolute left-3 top-3 text-stone-400" />
            <input
              type="text"
              placeholder="Search by Order #, Customer Name, Email, Phone..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full text-xs pl-9 pr-3 py-2 border border-stone-300 rounded-xs focus:outline-none focus:border-champagne-500"
            />
          </div>

          {/* Order Status Filter */}
          <select
            value={orderStatus}
            onChange={(e) => {
              setOrderStatus(e.target.value);
              setPage(1);
            }}
            className="text-xs p-2 bg-white border border-stone-300 rounded-xs focus:outline-none focus:border-champagne-500 font-medium"
          >
            <option value="all">All Order Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Processing">Processing</option>
            <option value="Shipped">Shipped</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>

          {/* Payment Status Filter */}
          <select
            value={paymentStatus}
            onChange={(e) => {
              setPaymentStatus(e.target.value);
              setPage(1);
            }}
            className="text-xs p-2 bg-white border border-stone-300 rounded-xs focus:outline-none focus:border-champagne-500 font-medium"
          >
            <option value="all">All Payment Statuses</option>
            <option value="PAID">Paid</option>
            <option value="PENDING">Pending</option>
            <option value="FAILED">Failed</option>
            <option value="REFUNDED">Refunded</option>
          </select>

          {/* Date Filter */}
          <select
            value={dateFilter}
            onChange={(e) => {
              setDateFilter(e.target.value);
              setPage(1);
            }}
            className="text-xs p-2 bg-white border border-stone-300 rounded-xs focus:outline-none focus:border-champagne-500 font-medium"
          >
            <option value="all">All Time</option>
            <option value="today">Today</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
          </select>
        </div>

        <div className="flex items-center justify-between text-xs text-stone-500 pt-1 font-medium">
          <span>Showing {orders.length} of {totalOrders} Orders</span>
          {(search || orderStatus !== 'all' || paymentStatus !== 'all' || dateFilter !== 'all') && (
            <button
              onClick={() => {
                setSearch('');
                setOrderStatus('all');
                setPaymentStatus('all');
                setDateFilter('all');
                setPage(1);
              }}
              className="text-rose-600 hover:underline font-semibold"
            >
              Reset Order Filters
            </button>
          )}
        </div>
      </div>

      {/* Main Order Table */}
      <div className="bg-white rounded-sm border border-stone-200 overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-12 text-center text-xs text-stone-500 flex items-center justify-center gap-2">
            <RefreshCw className="w-4 h-4 animate-spin text-champagne-700" />
            Loading customer orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <p className="font-serif text-lg text-charcoal-900">No orders found</p>
            <p className="text-xs text-stone-500">No customer purchases match the current search or filter parameters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-stone-700">
              <thead className="bg-stone-50 uppercase text-[10px] tracking-wider text-stone-500 font-semibold border-b border-stone-200">
                <tr>
                  <th className="py-3 px-4">Order Number</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Items</th>
                  <th className="py-3 px-4">Total</th>
                  <th className="py-3 px-4">Payment</th>
                  <th className="py-3 px-4">Order Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 font-medium">
                {orders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-stone-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-charcoal-900">
                      <Link to={`/admin/orders/${ord.id}`} className="hover:text-champagne-700 hover:underline">
                        {ord.orderNumber}
                      </Link>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <div>
                          <p className="font-semibold text-charcoal-900">{ord.customerName}</p>
                          <p className="text-[10px] text-stone-400">{ord.customerEmail}</p>
                        </div>
                        {ord.isGuest && (
                          <span className="text-[9px] bg-stone-100 text-stone-600 px-1.5 py-0.5 rounded-xs font-mono">
                            Guest
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-stone-500">
                      {new Date(ord.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>

                    <td className="py-3.5 px-4 font-mono text-stone-700">
                      {ord.itemCount} item{ord.itemCount === 1 ? '' : 's'}
                    </td>

                    <td className="py-3.5 px-4 font-serif font-bold text-charcoal-900">
                      ₹{ord.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>

                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded-xs uppercase ${
                        ord.paymentStatus === 'PAID'
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          : ord.paymentStatus === 'REFUNDED'
                          ? 'bg-purple-100 text-purple-800 border border-purple-200'
                          : 'bg-amber-100 text-amber-800 border border-amber-200'
                      }`}>
                        {ord.paymentStatus}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <Badge variant={
                        ord.orderStatus === 'Delivered'
                          ? 'stock'
                          : ord.orderStatus === 'Shipped'
                          ? 'info'
                          : ord.orderStatus === 'Cancelled'
                          ? 'outOfStock'
                          : 'bestseller'
                      }>
                        {ord.orderStatus}
                      </Badge>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <Link
                        to={`/admin/orders/${ord.id}`}
                        className="inline-flex items-center gap-1 text-xs text-stone-600 hover:text-charcoal-900 p-1.5 rounded-xs bg-stone-100 hover:bg-stone-200 font-semibold"
                        title="View Full Order Details"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View</span>
                      </Link>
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
    </div>
  );
};
