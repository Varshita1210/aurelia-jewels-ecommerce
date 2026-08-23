import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  ShoppingBag,
  Users,
  Package,
  AlertTriangle,
  TrendingUp,
  Eye,
  RefreshCw,
  Sparkles,
  BarChart3,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { adminService, DashboardData } from '../../services/adminService';
import { toast } from '../../store/useToastStore';

export const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [timeframe, setTimeframe] = useState<'7d' | '30d' | '3m' | 'year'>('30d');
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async (tf: '7d' | '30d' | '3m' | 'year') => {
    setLoading(true);
    const res = await adminService.getDashboardStats(tf);
    if (res.success && res.data) {
      setData(res.data);
    } else {
      toast.error('Failed to load live dashboard statistics', res.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchDashboard(timeframe);
  }, [timeframe]);

  const metrics = data?.metrics || {
    totalRevenue: 0,
    totalOrders: 0,
    totalCustomers: 0,
    totalProducts: 0,
    averageOrderValue: 0,
    pendingOrders: 0,
    lowStockProducts: 0,
  };

  const statCards = [
    {
      title: 'Total Revenue',
      value: `$${metrics.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      subtitle: `AOV: $${metrics.averageOrderValue.toFixed(2)}`,
      icon: DollarSign,
      color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
    {
      title: 'Total Orders',
      value: metrics.totalOrders.toString(),
      subtitle: `${metrics.pendingOrders} Pending Fulfillment`,
      icon: ShoppingBag,
      color: 'bg-blue-50 text-blue-700 border-blue-200',
    },
    {
      title: 'Total Customers',
      value: metrics.totalCustomers.toString(),
      subtitle: 'Registered buyers',
      icon: Users,
      color: 'bg-purple-50 text-purple-700 border-purple-200',
    },
    {
      title: 'Catalog Products',
      value: metrics.totalProducts.toString(),
      subtitle: `${metrics.lowStockProducts} Low Stock Items`,
      icon: Package,
      color: 'bg-amber-50 text-amber-700 border-amber-200',
    },
  ];

  // SVG Chart calculation helpers
  const chartData = data?.chartData || [];
  const maxRevenue = Math.max(...chartData.map((d) => d.revenue), 100);

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Header & Date Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-5">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-charcoal-900 flex items-center gap-2">
            Store Performance Overview
            <span className="text-[10px] uppercase font-mono tracking-widest bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold">
              Live DB
            </span>
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Real-time analytics, revenue metrics, orders, top selling items, and inventory status.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => fetchDashboard(timeframe)}
            className="p-2 text-stone-600 hover:text-charcoal-900 hover:bg-stone-200 rounded-sm transition-colors"
            title="Refresh Data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          {/* Timeframe selector tabs */}
          <div className="flex items-center gap-1 bg-stone-200/80 p-1 rounded-sm">
            {[
              { id: '7d', label: 'Last 7 Days' },
              { id: '30d', label: 'Last 30 Days' },
              { id: '3m', label: 'Last 3 Months' },
              { id: 'year', label: 'This Year' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setTimeframe(tab.id as any)}
                className={`
                  px-3 py-1 text-xs font-semibold rounded-xs transition-colors
                  ${timeframe === tab.id ? 'bg-charcoal-900 text-ivory-50 shadow-xs' : 'text-stone-700 hover:text-charcoal-900'}
                `}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} className="p-5 bg-white rounded-sm border border-stone-200 shadow-xs space-y-3 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">{card.title}</span>
                <div className={`p-2 rounded-sm border ${card.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div>
                <p className="font-serif text-2xl sm:text-3xl font-bold text-charcoal-900">
                  {loading ? <span className="inline-block w-20 h-7 bg-stone-200 animate-pulse rounded-xs" /> : card.value}
                </p>
                <p className="text-[11px] text-stone-500 mt-1 font-medium">{card.subtitle}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive Revenue & Orders Chart */}
      <div className="bg-white rounded-sm border border-stone-200 p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-3">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-champagne-700" />
            <h3 className="font-serif text-xl font-semibold text-charcoal-900">Revenue & Sales Volume</h3>
          </div>
          <p className="text-xs text-stone-500">
            Showing sales aggregated for {timeframe === '7d' ? '7 days' : timeframe === '30d' ? '30 days' : timeframe === '3m' ? '3 months' : 'this year'}
          </p>
        </div>

        {loading ? (
          <div className="h-64 flex items-center justify-center bg-stone-50 rounded-sm">
            <RefreshCw className="w-6 h-6 text-stone-400 animate-spin" />
          </div>
        ) : chartData.length === 0 ? (
          <div className="h-48 flex items-center justify-center text-xs text-stone-500 italic bg-stone-50 rounded-sm">
            No sales data recorded within this timeframe.
          </div>
        ) : (
          <div className="space-y-4">
            <div className="h-56 w-full flex items-end gap-2 pt-6 pb-2 px-2 border-b border-stone-200 bg-stone-50/50 rounded-sm relative">
              {chartData.map((pt, i) => {
                const heightPercent = Math.max((pt.revenue / maxRevenue) * 100, 8);
                return (
                  <div key={i} className="flex-1 flex flex-col items-center h-full justify-end group relative">
                    {/* Tooltip */}
                    <div className="absolute bottom-full mb-2 hidden group-hover:flex flex-col items-center z-10">
                      <div className="bg-charcoal-900 text-ivory-50 text-[10px] p-2 rounded-xs shadow-lg whitespace-nowrap">
                        <p className="font-bold text-champagne-300">${pt.revenue.toLocaleString()}</p>
                        <p>{pt.orders} Order{pt.orders === 1 ? '' : 's'}</p>
                        <p className="text-[9px] text-stone-400">{pt.label}</p>
                      </div>
                    </div>

                    <div
                      style={{ height: `${heightPercent}%` }}
                      className="w-full max-w-[28px] bg-gradient-to-t from-champagne-600 to-champagne-400 hover:from-champagne-700 hover:to-champagne-500 rounded-t-xs transition-all duration-300 cursor-pointer shadow-xs"
                    />
                    <span className="text-[9px] text-stone-400 mt-2 font-mono truncate max-w-full">
                      {pt.label.slice(5)}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="flex items-center justify-between text-xs text-stone-500 font-medium">
              <span>Timeline: {chartData[0]?.label} → {chartData[chartData.length - 1]?.label}</span>
              <span className="flex items-center gap-1 text-champagne-800 font-bold">
                <Sparkles className="w-3.5 h-3.5" /> Total Revenue in Window: ${chartData.reduce((acc, c) => acc + c.revenue, 0).toLocaleString()}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Grid: Recent Orders & Sidebar (Low Stock + Top Products) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Orders Queue */}
        <div className="lg:col-span-2 bg-white rounded-sm border border-stone-200 p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div>
              <h3 className="font-serif text-xl font-semibold text-charcoal-900">Recent Customer Orders</h3>
              <p className="text-xs text-stone-500">Live order queue from PostgreSQL database</p>
            </div>
            <Link to="/admin/orders" className="text-xs font-semibold text-champagne-700 hover:underline flex items-center gap-1">
              View All Orders &rarr;
            </Link>
          </div>

          {loading ? (
            <div className="p-8 text-center text-xs text-stone-500">Loading orders...</div>
          ) : (data?.recentOrders || []).length === 0 ? (
            <div className="p-8 text-center text-xs text-stone-500 italic bg-stone-50 rounded-sm">
              No orders found in database yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-stone-700">
                <thead className="bg-stone-50 uppercase text-[10px] tracking-wider text-stone-500 font-semibold border-y border-stone-200">
                  <tr>
                    <th className="py-3 px-3">Order Number</th>
                    <th className="py-3 px-3">Customer</th>
                    <th className="py-3 px-3">Date</th>
                    <th className="py-3 px-3">Total</th>
                    <th className="py-3 px-3">Payment</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 font-medium">
                  {data?.recentOrders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-stone-50/80 transition-colors">
                      <td className="py-3 px-3 font-mono font-bold text-charcoal-900">{ord.orderNumber}</td>
                      <td className="py-3 px-3">
                        <p className="font-semibold text-charcoal-900">{ord.customerName}</p>
                        <p className="text-[10px] text-stone-400">{ord.customerEmail}</p>
                      </td>
                      <td className="py-3 px-3 text-stone-500">
                        {new Date(ord.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-3 font-serif font-bold text-charcoal-900">
                        ${ord.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-3 px-3">
                        <span className={`px-2 py-0.5 text-[10px] font-bold rounded-xs uppercase ${
                          ord.paymentStatus === 'PAID' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {ord.paymentStatus}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <Badge variant={ord.orderStatus === 'Delivered' ? 'stock' : ord.orderStatus === 'Shipped' ? 'info' : 'bestseller'}>
                          {ord.orderStatus}
                        </Badge>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <Link to={`/admin/orders`} className="text-stone-400 hover:text-charcoal-900 p-1 inline-block">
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

        {/* Sidebar: Low Stock Warning & Top Products */}
        <div className="space-y-6">
          {/* Low Stock Alert Card */}
          <div className="bg-white rounded-sm border border-stone-200 p-6 space-y-4 shadow-xs">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2 text-rose-700">
                <AlertTriangle className="w-5 h-5" />
                <h3 className="font-serif text-lg font-semibold text-charcoal-900">Low Stock Alert</h3>
              </div>
              <span className="text-xs font-semibold bg-rose-100 text-rose-800 px-2.5 py-0.5 rounded-full font-mono">
                {metrics.lowStockProducts} Alerts
              </span>
            </div>

            {(data?.lowStockItems || []).length === 0 ? (
              <p className="text-xs text-stone-500 italic py-2">All inventory levels are healthy!</p>
            ) : (
              <div className="space-y-3 divide-y divide-stone-100">
                {data?.lowStockItems.map((prod) => (
                  <div key={prod.id} className="pt-3 first:pt-0 flex items-center justify-between text-xs">
                    <div className="flex-1 pr-2 min-w-0">
                      <p className="font-semibold text-charcoal-900 truncate">{prod.name}</p>
                      <p className="text-stone-500 font-mono text-[10px]">SKU: {prod.sku}</p>
                    </div>
                    <span className="font-bold text-rose-700 bg-rose-50 px-2 py-1 rounded-xs border border-rose-200 whitespace-nowrap">
                      {prod.stock} left
                    </span>
                  </div>
                ))}
              </div>
            )}

            <Button
              variant="secondary"
              size="sm"
              fullWidth
              onClick={() => navigate('/admin/inventory')}
              className="mt-2 text-xs"
            >
              Manage Inventory
            </Button>
          </div>

          {/* Top Products Card */}
          <div className="bg-white rounded-sm border border-stone-200 p-6 space-y-4 shadow-xs">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2 text-champagne-800">
                <TrendingUp className="w-5 h-5" />
                <h3 className="font-serif text-lg font-semibold text-charcoal-900">Top Selling Products</h3>
              </div>
            </div>

            {(data?.topProducts || []).length === 0 ? (
              <p className="text-xs text-stone-500 italic py-2">No sales statistics registered yet.</p>
            ) : (
              <div className="space-y-3 divide-y divide-stone-100">
                {data?.topProducts.map((prod) => (
                  <div key={prod.id} className="pt-3 first:pt-0 flex items-center gap-3 text-xs">
                    {prod.image ? (
                      <img src={prod.image} alt="" className="w-9 h-9 rounded-xs object-cover border border-stone-200 flex-shrink-0" />
                    ) : (
                      <div className="w-9 h-9 rounded-xs bg-stone-100 border border-stone-200 flex items-center justify-center text-stone-400 font-bold">
                        P
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-charcoal-900 truncate">{prod.name}</p>
                      <p className="text-[10px] text-stone-400 font-mono">SKU: {prod.sku}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-serif font-bold text-charcoal-900">${prod.revenue.toLocaleString()}</p>
                      <p className="text-[10px] text-emerald-700 font-semibold">{prod.unitsSold} sold</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
