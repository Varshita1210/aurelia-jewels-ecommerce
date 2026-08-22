import React, { useState } from 'react';
import { User, Package, MapPin, Heart, Shield, LogOut } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

export const CustomerAccountPage: React.FC = () => {
  const { user, logout, setRole } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'profile' | 'orders' | 'addresses'>('orders');

  const demoOrders = [
    {
      id: 'AUR-98412',
      date: '2026-08-10',
      total: 1250,
      status: 'Delivered',
      itemsCount: 1,
      itemTitle: 'Aurora Diamond Necklace',
    },
    {
      id: 'AUR-97104',
      date: '2026-06-22',
      total: 480,
      status: 'Shipped',
      itemsCount: 1,
      itemTitle: 'Celeste Pearl Earrings',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header Profile Badge */}
      <div className="bg-ivory-50 p-6 sm:p-8 rounded-sm border border-ivory-300 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-luxury">
        <div className="flex items-center gap-4">
          <img
            src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'}
            alt={user?.name}
            className="w-16 h-16 rounded-full object-cover border-2 border-champagne-400"
          />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-serif text-2xl font-semibold text-charcoal-900">{user?.name}</h1>
              <Badge variant="gold">{user?.role}</Badge>
            </div>
            <p className="text-xs text-charcoal-500">{user?.email}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setRole(user?.role === 'ADMIN' ? 'CUSTOMER' : 'ADMIN')}
          >
            <Shield className="w-3.5 h-3.5 mr-1.5" />
            <span>Switch Role to {user?.role === 'ADMIN' ? 'Customer' : 'Admin'}</span>
          </Button>

          <Button variant="secondary" size="sm" onClick={logout}>
            <LogOut className="w-3.5 h-3.5 mr-1.5" />
            <span>Log Out</span>
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-ivory-300 gap-8">
        {[
          { id: 'orders', label: 'Order History', icon: Package },
          { id: 'profile', label: 'Profile Details', icon: User },
          { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`
                flex items-center gap-2 py-3 text-xs uppercase tracking-widest font-semibold border-b-2 transition-colors
                ${activeTab === tab.id ? 'border-champagne-500 text-champagne-600' : 'border-transparent text-charcoal-500 hover:text-charcoal-800'}
              `}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          <h3 className="font-serif text-xl font-semibold text-charcoal-900">Your Recent Orders</h3>
          <div className="space-y-4">
            {demoOrders.map((order) => (
              <div key={order.id} className="p-6 bg-ivory-50 rounded-sm border border-ivory-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="font-serif font-semibold text-charcoal-900 text-lg">Order #{order.id}</span>
                    <Badge variant={order.status === 'Delivered' ? 'stock' : 'info'}>{order.status}</Badge>
                  </div>
                  <p className="text-xs text-charcoal-500 mt-1">Placed on {order.date} &bull; {order.itemTitle}</p>
                </div>
                <div className="text-right">
                  <span className="font-serif font-bold text-lg text-charcoal-900">${order.total}</span>
                  <button className="block text-xs text-champagne-600 hover:underline mt-1 font-medium">
                    View Invoice & Tracking &rarr;
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'profile' && (
        <div className="max-w-md p-6 bg-ivory-50 rounded-sm border border-ivory-200 space-y-4">
          <h3 className="font-serif text-xl font-semibold text-charcoal-900">Personal Information</h3>
          <div className="space-y-2 text-xs">
            <p><strong className="text-charcoal-500">Name:</strong> {user?.name}</p>
            <p><strong className="text-charcoal-500">Email:</strong> {user?.email}</p>
            <p><strong className="text-charcoal-500">Phone:</strong> {user?.phone || '+1 (555) 234-5678'}</p>
          </div>
        </div>
      )}

      {activeTab === 'addresses' && (
        <div className="max-w-md p-6 bg-ivory-50 rounded-sm border border-ivory-200 space-y-3">
          <div className="flex justify-between items-center">
            <h3 className="font-serif text-xl font-semibold text-charcoal-900">Default Shipping Address</h3>
            <Badge variant="gold">Primary</Badge>
          </div>
          {user?.addresses && user.addresses[0] ? (
            <div className="text-xs text-charcoal-700 leading-relaxed">
              <p className="font-semibold">{user.addresses[0].name}</p>
              <p>{user.addresses[0].street}</p>
              <p>{user.addresses[0].city}, {user.addresses[0].state} {user.addresses[0].postalCode}</p>
              <p>{user.addresses[0].country}</p>
            </div>
          ) : (
            <p className="text-xs text-charcoal-500">No saved addresses found.</p>
          )}
        </div>
      )}
    </div>
  );
};
