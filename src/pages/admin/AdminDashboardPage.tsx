import React, { useState } from 'react';
import { DollarSign, ShoppingBag, Users, Package, AlertTriangle, TrendingUp, ArrowUpRight, Plus, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { MOCK_PRODUCTS } from '../../data/mockData';

export const AdminDashboardPage: React.FC = () => {
  const [dateFilter, setDateFilter] = useState<'today' | '7d' | '30d' | '3m' | 'year'>('30d');

  const lowStockProducts = MOCK_PRODUCTS.filter((p) => p.stock <= 5);

  const stats = [
    { title: 'Total Revenue', value: '$48,250', change: '+14.2%', icon: DollarSign, trend: 'up' },
    { title: 'Total Orders', value: '142', change: '+8.5%', icon: ShoppingBag, trend: 'up' },
    { title: 'Total Customers', value: '98', change: '+12.1%', icon: Users, trend: 'up' },
    { title: 'Active Products', value: MOCK_PRODUCTS.length.toString(), change: 'Catalog', icon: Package, trend: 'neutral' },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header & Date Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-5">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-charcoal-900">Store Performance Overview</h1>
          <p className="text-xs text-stone-500 mt-1">Real-time e-commerce analytics, revenue streams, and inventory status.</p>
        </div>

        {/* Date Filter Pills */}
        <div className="flex items-center gap-1.5 bg-stone-200/80 p-1 rounded-sm">
          {[
            { id: 'today', label: 'Today' },
            { id: '7d', label: '7 Days' },
            { id: '30d', label: '30 Days' },
            { id: '3m', label: '3 Months' },
            { id: 'year', label: 'This Year' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setDateFilter(item.id as any)}
              className={`
                px-3 py-1 text-xs font-semibold rounded-xs transition-colors
                ${dateFilter === item.id ? 'bg-charcoal-900 text-ivory-50 shadow-xs' : 'text-stone-700 hover:text-charcoal-900'}
              `}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div key={i} className="p-6 bg-white rounded-sm border border-stone-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">{stat.title}</span>
                <div className="p-2 bg-stone-100 rounded-sm text-champagne-700">
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="font-serif text-3xl font-bold text-charcoal-900">{stat.value}</span>
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-xs flex items-center gap-0.5">
                  <TrendingUp className="w-3 h-3" />
                  {stat.change}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Grid: Orders & Low Stock Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Orders Queue */}
        <div className="lg:col-span-2 bg-white rounded-sm border border-stone-200 p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <h3 className="font-serif text-xl font-semibold text-charcoal-900">Recent Customer Orders</h3>
            <Link to="/admin/orders" className="text-xs font-semibold text-champagne-700 hover:underline">
              View All Orders &rarr;
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-stone-700">
              <thead className="bg-stone-50 uppercase text-[10px] tracking-wider text-stone-500 font-semibold border-y border-stone-200">
                <tr>
                  <th className="py-3 px-4">Order ID</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 font-medium">
                {[
                  { id: 'AUR-98412', name: 'Eleanor Vance', amount: '$1,250', status: 'Delivered' },
                  { id: 'AUR-97104', name: 'Sophia Al-Mansoor', amount: '$480', status: 'Processing' },
                  { id: 'AUR-96890', name: 'Genevieve Thorne', amount: '$890', status: 'Shipped' },
                  { id: 'AUR-95431', name: 'Marcus Sterling', amount: '$2,450', status: 'Pending' },
                ].map((row) => (
                  <tr key={row.id} className="hover:bg-stone-50/80 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-charcoal-900">{row.id}</td>
                    <td className="py-3 px-4">{row.name}</td>
                    <td className="py-3 px-4 font-serif font-bold text-charcoal-900">{row.amount}</td>
                    <td className="py-3 px-4">
                      <Badge variant={row.status === 'Delivered' ? 'stock' : row.status === 'Shipped' ? 'info' : 'bestseller'}>
                        {row.status}
                      </Badge>
                    </td>
                    <td className="py-3 px-4">
                      <Link to={`/admin/orders`} className="text-stone-400 hover:text-charcoal-900">
                        <Eye className="w-4 h-4" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock Warning Sidebar */}
        <div className="bg-white rounded-sm border border-stone-200 p-6 space-y-4 shadow-xs h-fit">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div className="flex items-center gap-2 text-rose-700">
              <AlertTriangle className="w-5 h-5" />
              <h3 className="font-serif text-lg font-semibold text-charcoal-900">Low Stock Warning</h3>
            </div>
            <span className="text-xs font-semibold bg-rose-100 text-rose-800 px-2 py-0.5 rounded-full">
              {lowStockProducts.length} Alert
            </span>
          </div>

          <div className="space-y-3 divide-y divide-stone-100">
            {lowStockProducts.map((prod) => (
              <div key={prod.id} className="pt-3 first:pt-0 flex items-center justify-between text-xs">
                <div>
                  <p className="font-semibold text-charcoal-900 line-clamp-1">{prod.name}</p>
                  <p className="text-stone-500 font-mono">SKU: {prod.sku}</p>
                </div>
                <span className="font-bold text-rose-700 bg-rose-50 px-2 py-1 rounded-xs">
                  {prod.stock} Left
                </span>
              </div>
            ))}
          </div>

          <Button
            variant="secondary"
            size="sm"
            fullWidth
            onClick={() => {}}
            className="mt-4 text-xs"
          >
            Update Inventory Stock
          </Button>
        </div>
      </div>
    </div>
  );
};
