import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Package, Heart, MapPin, Settings, LogOut, Shield } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { Badge } from '../../components/ui/Badge';

export const AccountLayout: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout, setRole } = useAuthStore();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navItems = [
    { name: 'Overview', path: '/account', end: true, icon: LayoutDashboard },
    { name: 'Order History', path: '/account/orders', end: false, icon: Package },
    { name: 'Wishlist', path: '/account/wishlist', end: false, icon: Heart },
    { name: 'Saved Addresses', path: '/account/addresses', end: false, icon: MapPin },
    { name: 'Account Settings', path: '/account/settings', end: false, icon: Settings },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-fade-in">
      {/* Customer Header Banner */}
      <div className="bg-ivory-50 p-6 sm:p-8 rounded-sm border border-ivory-300 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-luxury">
        <div className="flex items-center gap-4">
          <img
            src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'}
            alt={user?.name}
            className="w-16 h-16 rounded-full object-cover border-2 border-champagne-400 shadow-xs"
          />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-serif text-2xl font-semibold text-charcoal-900">{user?.name}</h1>
              <Badge variant="gold">{user?.role}</Badge>
            </div>
            <p className="text-xs text-charcoal-500 mt-0.5">{user?.email} &bull; Member since {user?.createdAt || '2024'}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setRole(user?.role === 'ADMIN' ? 'CUSTOMER' : 'ADMIN')}
            className="text-xs text-champagne-800 bg-champagne-100 hover:bg-champagne-200 border border-champagne-300 px-3 py-1.5 rounded-sm font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Shield className="w-3.5 h-3.5 text-champagne-600" />
            <span>Switch Role to {user?.role === 'ADMIN' ? 'Customer' : 'Admin'}</span>
          </button>

          <button
            onClick={handleLogout}
            className="text-xs text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 px-3 py-1.5 rounded-sm font-semibold flex items-center gap-1.5 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Navigation Sidebar */}
        <aside className="lg:col-span-1 space-y-1 bg-ivory-50 p-4 rounded-sm border border-ivory-300 shadow-xs h-fit">
          <p className="text-[10px] uppercase tracking-widest font-semibold text-charcoal-400 px-3 mb-2">
            Collector Menu
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.name}
                to={item.path}
                end={item.end}
                className={({ isActive }) => `
                  flex items-center gap-3 px-3.5 py-2.5 rounded-xs text-xs font-semibold tracking-wider uppercase transition-colors
                  ${isActive ? 'bg-charcoal-900 text-ivory-50 shadow-xs' : 'text-charcoal-700 hover:bg-ivory-200'}
                `}
              >
                <Icon className="w-4 h-4 text-champagne-500" />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </aside>

        {/* Outlet Content Area */}
        <main className="lg:col-span-3">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
