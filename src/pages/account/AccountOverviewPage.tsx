import React from 'react';
import { Link } from 'react-router-dom';
import { Package, Heart, MapPin, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { useWishlistStore } from '../../store/useWishlistStore';
import { Badge } from '../../components/ui/Badge';
import { formatINR } from '../../utils/formatters';

export const AccountOverviewPage: React.FC = () => {
  const { user } = useAuthStore();
  const { items: wishlistItems } = useWishlistStore();

  const demoOrders = [
    {
      id: 'AUR-98412',
      date: '2026-08-10',
      total: 1250,
      status: 'Delivered',
      itemTitle: 'Aurora Diamond Necklace',
    },
    {
      id: 'AUR-97104',
      date: '2026-06-22',
      total: 480,
      status: 'Shipped',
      itemTitle: 'Celeste Pearl Earrings',
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="space-y-1 border-b border-ivory-300 pb-4">
        <span className="text-xs uppercase tracking-[0.25em] text-champagne-600 font-semibold block">
          Welcome Back
        </span>
        <h2 className="font-serif text-3xl font-normal text-charcoal-900">
          Hello, {user?.firstName || user?.name}!
        </h2>
        <p className="text-xs text-charcoal-500 font-light">
          From your personal dashboard you can review orders, track shipments, update delivery addresses, and manage your wishlist.
        </p>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="p-6 bg-ivory-50 border border-ivory-300 rounded-sm space-y-2 shadow-xs">
          <div className="flex items-center justify-between text-champagne-600">
            <Package className="w-5 h-5" />
            <span className="text-xs font-semibold uppercase text-charcoal-400">Total Orders</span>
          </div>
          <span className="font-serif text-3xl font-bold text-charcoal-900 block">{demoOrders.length}</span>
          <Link to="/account/orders" className="text-[11px] font-semibold text-champagne-600 hover:underline inline-block">
            View Order History &rarr;
          </Link>
        </div>

        <div className="p-6 bg-ivory-50 border border-ivory-300 rounded-sm space-y-2 shadow-xs">
          <div className="flex items-center justify-between text-champagne-600">
            <Heart className="w-5 h-5" />
            <span className="text-xs font-semibold uppercase text-charcoal-400">Saved Wishlist</span>
          </div>
          <span className="font-serif text-3xl font-bold text-charcoal-900 block">{wishlistItems.length}</span>
          <Link to="/account/wishlist" className="text-[11px] font-semibold text-champagne-600 hover:underline inline-block">
            Browse Favorites &rarr;
          </Link>
        </div>

        <div className="p-6 bg-ivory-50 border border-ivory-300 rounded-sm space-y-2 shadow-xs">
          <div className="flex items-center justify-between text-champagne-600">
            <MapPin className="w-5 h-5" />
            <span className="text-xs font-semibold uppercase text-charcoal-400">Saved Addresses</span>
          </div>
          <span className="font-serif text-3xl font-bold text-charcoal-900 block">{user?.addresses?.length || 1}</span>
          <Link to="/account/addresses" className="text-[11px] font-semibold text-champagne-600 hover:underline inline-block">
            Manage Address Book &rarr;
          </Link>
        </div>
      </div>

      {/* Recent Orders Preview */}
      <div className="bg-ivory-50 border border-ivory-300 rounded-sm p-6 space-y-4 shadow-xs">
        <div className="flex items-center justify-between border-b border-ivory-200 pb-3">
          <h3 className="font-serif text-xl font-semibold text-charcoal-900">Recent Purchases</h3>
          <Link to="/account/orders" className="text-xs font-semibold text-champagne-600 hover:underline">
            View All Orders
          </Link>
        </div>

        <div className="space-y-3 divide-y divide-ivory-200">
          {demoOrders.map((ord) => (
            <div key={ord.id} className="pt-3 first:pt-0 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-serif font-bold text-charcoal-900 text-sm">Order #{ord.id}</span>
                  <Badge variant={ord.status === 'Delivered' ? 'stock' : 'info'}>{ord.status}</Badge>
                </div>
                <p className="text-charcoal-500 mt-0.5">Placed on {ord.date} &bull; {ord.itemTitle}</p>
              </div>

              <div className="flex items-center gap-4">
                <span className="font-serif font-bold text-base text-charcoal-900">{formatINR(ord.total)} (${ord.total})</span>
                <Link
                  to={`/account/orders/${ord.id}`}
                  className="px-3 py-1.5 bg-ivory-200 hover:bg-ivory-300 text-charcoal-800 font-semibold rounded-xs transition-colors text-[11px]"
                >
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
