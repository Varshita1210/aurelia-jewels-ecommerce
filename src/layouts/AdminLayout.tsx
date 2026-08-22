import React, { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  Boxes,
  ShoppingBag,
  Users,
  Tag,
  Star,
  LogOut,
  ExternalLink,
  Shield,
  Menu,
  X,
  ChevronRight
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';

export const AdminLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, setRole } = useAuthStore();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const navigation = [
    { name: 'Dashboard Overview', href: '/admin', icon: LayoutDashboard },
    { name: 'Product Catalog', href: '/admin/products', icon: Package },
    { name: 'Categories', href: '/admin/categories', icon: FolderTree },
    { name: 'Collections', href: '/admin/collections', icon: Boxes },
    { name: 'Inventory Alerts', href: '/admin/inventory', icon: Boxes },
    { name: 'Orders Management', href: '/admin/orders', icon: ShoppingBag },
    { name: 'Customer Database', href: '/admin/customers', icon: Users },
    { name: 'Coupons & Promos', href: '/admin/coupons', icon: Tag },
    { name: 'Customer Reviews', href: '/admin/reviews', icon: Star },
  ];

  return (
    <div className="min-h-screen bg-stone-100 flex flex-col font-sans">
      {/* Top Admin Header */}
      <header className="bg-charcoal-900 text-ivory-100 h-16 border-b border-charcoal-800 flex items-center justify-between px-4 sm:px-6 sticky top-0 z-30 shadow-md">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="lg:hidden p-2 text-charcoal-300 hover:text-ivory-50"
          >
            {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link to="/admin" className="flex items-center gap-2">
            <span className="font-serif text-xl font-bold tracking-widest text-ivory-50 uppercase">
              Aurelia
            </span>
            <span className="text-[9px] uppercase tracking-wider bg-champagne-400 text-charcoal-900 px-2 py-0.5 font-bold rounded-xs">
              Admin Portal
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-4">
          {/* Quick return to storefront */}
          <Link
            to="/"
            className="text-xs text-charcoal-300 hover:text-champagne-300 flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-charcoal-800 hover:bg-charcoal-700 transition-colors border border-charcoal-700"
          >
            <span>View Storefront</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          {/* Role Switcher Pill */}
          <button
            onClick={() => {
              setRole('CUSTOMER');
              navigate('/');
            }}
            className="hidden sm:flex items-center gap-1.5 text-xs text-champagne-400 bg-champagne-950/60 border border-champagne-400/40 px-3 py-1.5 rounded-sm hover:bg-champagne-900 transition-colors"
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Switch to Customer</span>
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar Navigation */}
        <aside
          className={`
            fixed lg:static inset-y-0 left-0 z-20 w-64 bg-charcoal-900 text-ivory-200 border-r border-charcoal-800
            transform transition-transform duration-300 ease-in-out lg:translate-x-0 pt-16 lg:pt-0
            flex flex-col justify-between
            ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          `}
        >
          <div className="p-4 overflow-y-auto flex-1">
            <div className="mb-6 px-3 py-3 bg-charcoal-800/80 rounded-sm border border-charcoal-700">
              <p className="text-[10px] uppercase tracking-wider text-champagne-400 font-semibold">
                Logged in as
              </p>
              <p className="text-sm font-semibold text-ivory-50 truncate">{user?.name || 'Administrator'}</p>
              <p className="text-xs text-charcoal-400 truncate">{user?.email || 'admin@aureliajewels.com'}</p>
            </div>

            <p className="px-3 text-[10px] font-semibold uppercase tracking-widest text-charcoal-500 mb-2">
              Management Menu
            </p>

            <nav className="space-y-1">
              {navigation.map((item) => {
                const isActive = location.pathname === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    onClick={() => setIsSidebarOpen(false)}
                    className={`
                      flex items-center justify-between px-3.5 py-2.5 rounded-sm text-xs font-medium transition-colors
                      ${isActive
                        ? 'bg-champagne-400 text-charcoal-900 font-semibold shadow-xs'
                        : 'text-charcoal-300 hover:bg-charcoal-800 hover:text-ivory-50'}
                    `}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="w-4 h-4" />
                      <span>{item.name}</span>
                    </div>
                    {isActive && <ChevronRight className="w-3.5 h-3.5" />}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="p-4 border-t border-charcoal-800">
            <button
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-rose-400 hover:bg-rose-950/40 rounded-sm border border-rose-900/40 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Log Out</span>
            </button>
          </div>
        </aside>

        {/* Main Admin Content Container */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8 bg-stone-100">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
