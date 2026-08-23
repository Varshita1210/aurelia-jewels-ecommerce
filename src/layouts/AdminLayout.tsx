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
  Settings,
  LogOut,
  ExternalLink,
  Shield,
  Menu,
  X,
  ChevronRight,
  Bell,
  User as UserIcon,
  Search,
  Image as ImageIcon,
  Layout,
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { ToastContainer } from '../components/ui/Toast';

export const AdminLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, setRole } = useAuthStore();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const navigation = [
    { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { name: 'Products', href: '/admin/products', icon: Package },
    { name: 'Categories', href: '/admin/categories', icon: FolderTree },
    { name: 'Collections', href: '/admin/collections', icon: Boxes },
    { name: 'Inventory', href: '/admin/inventory', icon: Boxes },
    { name: 'Orders', href: '/admin/orders', icon: ShoppingBag },
    { name: 'Customers', href: '/admin/customers', icon: Users },
    { name: 'Coupons', href: '/admin/coupons', icon: Tag },
    { name: 'Reviews', href: '/admin/reviews', icon: Star },
    { name: 'Content (CMS)', href: '/admin/content', icon: Layout },
    { name: 'Media Library', href: '/admin/media', icon: ImageIcon },
    { name: 'Settings', href: '/admin/settings', icon: Settings },
  ];

  // Generate dynamic breadcrumb segments
  const pathSegments = location.pathname.split('/').filter(Boolean);
  const breadcrumbs = pathSegments.map((segment, index) => {
    const url = `/${pathSegments.slice(0, index + 1).join('/')}`;
    const name = segment.charAt(0).toUpperCase() + segment.slice(1);
    return { name, url };
  });

  return (
    <div className="min-h-screen bg-stone-100 flex flex-col font-sans">
      <ToastContainer />

      {/* Top Admin Header */}
      <header className="bg-charcoal-900 text-ivory-100 h-16 border-b border-charcoal-800 flex items-center justify-between px-4 sm:px-6 sticky top-0 z-30 shadow-md">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="lg:hidden p-2 text-charcoal-300 hover:text-ivory-50 rounded-xs hover:bg-charcoal-800"
            aria-label="Toggle Navigation Sidebar"
          >
            {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link to="/admin" className="flex items-center gap-2">
            <span className="font-serif text-xl font-bold tracking-widest text-ivory-50 uppercase">
              Aurelia
            </span>
            <span className="text-[9px] uppercase tracking-wider bg-champagne-400 text-charcoal-900 px-2 py-0.5 font-bold rounded-xs">
              Admin
            </span>
          </Link>

          {/* Breadcrumbs - Desktop */}
          <nav className="hidden md:flex items-center gap-1.5 text-xs text-charcoal-400 ml-4 border-l border-charcoal-800 pl-4">
            {breadcrumbs.map((b, idx) => (
              <React.Fragment key={b.url}>
                {idx > 0 && <ChevronRight className="w-3 h-3 text-charcoal-600" />}
                <Link
                  to={b.url}
                  className={`hover:text-champagne-300 transition-colors ${
                    idx === breadcrumbs.length - 1 ? 'font-semibold text-ivory-200' : ''
                  }`}
                >
                  {b.name}
                </Link>
              </React.Fragment>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          {/* Global Admin Search Quick Field */}
          <div className="hidden lg:flex items-center relative">
            <Search className="w-3.5 h-3.5 absolute left-3 text-charcoal-400" />
            <input
              type="text"
              placeholder="Search catalog, SKU..."
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  const target = e.target as HTMLInputElement;
                  if (target.value.trim()) {
                    navigate(`/admin/products?search=${encodeURIComponent(target.value.trim())}`);
                  }
                }
              }}
              className="bg-charcoal-800 border border-charcoal-700 text-xs text-ivory-100 placeholder-charcoal-400 pl-8 pr-3 py-1.5 rounded-sm focus:outline-none focus:border-champagne-400 w-48 transition-all focus:w-64"
            />
          </div>

          {/* View Storefront Link */}
          <Link
            to="/"
            className="text-xs text-charcoal-300 hover:text-champagne-300 flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm bg-charcoal-800 hover:bg-charcoal-700 transition-colors border border-charcoal-700"
            title="Navigate to Customer Storefront"
          >
            <span className="hidden sm:inline">Storefront</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          {/* Quick Role Switcher */}
          <button
            onClick={() => {
              setRole('CUSTOMER');
              navigate('/');
            }}
            className="hidden sm:flex items-center gap-1.5 text-xs text-champagne-400 bg-champagne-950/60 border border-champagne-400/40 px-2.5 py-1.5 rounded-sm hover:bg-champagne-900 transition-colors"
            title="Switch to Customer Mode"
          >
            <Shield className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Customer Mode</span>
          </button>

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
              className="p-2 text-charcoal-300 hover:text-ivory-50 relative rounded-sm hover:bg-charcoal-800 transition-colors"
              aria-label="Admin Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full animate-pulse" />
            </button>

            {isNotificationsOpen && (
              <div className="absolute right-0 mt-2 w-72 bg-charcoal-900 border border-charcoal-700 rounded-sm shadow-xl z-50 p-3 space-y-2 text-xs text-ivory-200">
                <div className="flex items-center justify-between border-b border-charcoal-800 pb-2">
                  <span className="font-semibold text-ivory-50">Notifications</span>
                  <span className="text-[10px] bg-rose-900/60 text-rose-300 px-1.5 py-0.5 rounded-xs">
                    Live Alerts
                  </span>
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  <div className="p-2 bg-charcoal-800/80 rounded-xs border-l-2 border-amber-400">
                    <p className="font-semibold text-ivory-100">Low Stock Alert</p>
                    <p className="text-charcoal-400 text-[11px] mt-0.5">3 products fall below threshold safety stock.</p>
                  </div>
                  <div className="p-2 bg-charcoal-800/80 rounded-xs border-l-2 border-emerald-400">
                    <p className="font-semibold text-ivory-100">Cloudinary Ready</p>
                    <p className="text-charcoal-400 text-[11px] mt-0.5">Phase 12 Media Library operational.</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Admin Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
              className="flex items-center gap-2 p-1.5 text-xs text-ivory-100 hover:bg-charcoal-800 rounded-sm border border-transparent hover:border-charcoal-700 transition-colors"
            >
              <div className="w-7 h-7 rounded-full bg-champagne-400 text-charcoal-900 font-bold flex items-center justify-center text-xs">
                {user?.firstName ? user.firstName.charAt(0) : 'A'}
              </div>
              <span className="hidden sm:inline font-semibold max-w-[100px] truncate">
                {user?.firstName || 'Admin'}
              </span>
            </button>

            {isProfileMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-charcoal-900 border border-charcoal-700 rounded-sm shadow-xl z-50 py-1 text-xs text-ivory-200 divide-y divide-charcoal-800">
                <div className="px-3 py-2">
                  <p className="font-semibold text-ivory-50 truncate">{user?.name || 'Administrator'}</p>
                  <p className="text-[10px] text-charcoal-400 truncate">{user?.email || 'admin@aurelia.com'}</p>
                </div>
                <div className="py-1">
                  <Link
                    to="/admin/settings"
                    onClick={() => setIsProfileMenuOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 hover:bg-charcoal-800 text-charcoal-300 hover:text-ivory-50"
                  >
                    <UserIcon className="w-3.5 h-3.5" />
                    <span>Admin Profile</span>
                  </Link>
                  <Link
                    to="/"
                    onClick={() => setIsProfileMenuOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 hover:bg-charcoal-800 text-charcoal-300 hover:text-ivory-50"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Storefront</span>
                  </Link>
                </div>
                <div className="py-1">
                  <button
                    onClick={() => {
                      setIsProfileMenuOpen(false);
                      logout();
                      navigate('/');
                    }}
                    className="w-full text-left flex items-center gap-2 px-3 py-2 hover:bg-rose-950/40 text-rose-400 font-semibold"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Overlay backdrop for mobile drawer */}
        {isSidebarOpen && (
          <div
            className="fixed inset-0 bg-charcoal-950/70 backdrop-blur-xs z-20 lg:hidden"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        {/* Sidebar Navigation */}
        <aside
          className={`
            fixed lg:static inset-y-0 left-0 z-30 w-64 bg-charcoal-900 text-ivory-200 border-r border-charcoal-800
            transform transition-transform duration-300 ease-in-out lg:translate-x-0 pt-16 lg:pt-0
            flex flex-col justify-between shadow-2xl lg:shadow-none
            ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          `}
        >
          <div className="p-4 overflow-y-auto flex-1 space-y-4">
            <div className="px-3 py-2.5 bg-charcoal-800/80 rounded-sm border border-charcoal-700 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-champagne-400/20 text-champagne-300 flex items-center justify-center font-bold font-serif">
                A
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[10px] uppercase tracking-wider text-champagne-400 font-semibold">
                  Admin Panel
                </p>
                <p className="text-xs font-semibold text-ivory-50 truncate">{user?.name || 'Administrator'}</p>
              </div>
            </div>

            <div>
              <p className="px-3 text-[10px] font-semibold uppercase tracking-widest text-charcoal-500 mb-2">
                Navigation
              </p>

              <nav className="space-y-1">
                {navigation.map((item) => {
                  const isActive =
                    item.href === '/admin'
                      ? location.pathname === '/admin'
                      : location.pathname.startsWith(item.href);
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
          </div>

          {/* Sidebar Bottom Profile & Logout */}
          <div className="p-4 border-t border-charcoal-800 space-y-3 bg-charcoal-900">
            <div className="flex items-center justify-between text-xs text-charcoal-300 px-1">
              <div className="flex items-center gap-2">
                <UserIcon className="w-3.5 h-3.5 text-champagne-400" />
                <span className="truncate max-w-[120px]">{user?.email || 'admin@aurelia.com'}</span>
              </div>
              <span className="text-[9px] bg-emerald-950 text-emerald-300 px-1.5 py-0.5 rounded-xs font-mono">
                ADMIN
              </span>
            </div>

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
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-stone-100">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
