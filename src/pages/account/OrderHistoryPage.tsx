import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, ExternalLink } from 'lucide-react';
import { orderService } from '../../services/orderService';
import { useAuthStore } from '../../store/useAuthStore';
import { Order } from '../../types';
import { Badge } from '../../components/ui/Badge';
import { formatINR } from '../../utils/formatters';

export const OrderHistoryPage: React.FC = () => {
  const { user } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      setIsLoading(true);
      const userOrders = await orderService.getOrdersByUserId(user?.id || 'usr-customer-1');
      setOrders(userOrders);
      setIsLoading(false);
    };
    fetchOrders();
  }, [user]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="border-b border-ivory-300 pb-4">
        <h2 className="font-serif text-3xl font-normal text-charcoal-900">Order History ({orders.length})</h2>
        <p className="text-xs text-charcoal-500 font-light mt-1">
          Track active shipments, view past receipts, and inspect item details.
        </p>
      </div>

      {isLoading ? (
        <div className="py-12 text-center text-xs text-charcoal-400">Loading order records...</div>
      ) : orders.length === 0 ? (
        <div className="p-8 text-center bg-ivory-50 border border-ivory-300 rounded-sm space-y-3">
          <Package className="w-8 h-8 text-champagne-600 mx-auto" />
          <h3 className="font-serif text-xl text-charcoal-900 font-semibold">No Orders Placed Yet</h3>
          <p className="text-xs text-charcoal-500">Your completed purchases will appear here.</p>
          <Link to="/shop" className="inline-block px-4 py-2 bg-charcoal-900 text-ivory-50 text-xs font-semibold rounded-xs uppercase tracking-wider">
            Explore Fine Jewelry
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((ord) => {
            const firstItemName = ord.items[0]?.productName || 'Fine Jewelry';
            return (
              <div key={ord.id} className="p-6 bg-ivory-50 border border-ivory-300 rounded-sm space-y-4 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-ivory-200 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-serif font-bold text-charcoal-900 text-lg">Order #{ord.orderNumber}</span>
                      <Badge variant={ord.status === 'Delivered' ? 'stock' : ord.status === 'Shipped' ? 'info' : 'bestseller'}>
                        {ord.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-charcoal-500 mt-0.5">Placed on {ord.createdAt}</p>
                  </div>

                  <div className="text-right">
                    <span className="font-serif font-bold text-xl text-charcoal-900">{formatINR(ord.total)}</span>
                    <span className="text-xs text-charcoal-400 block font-mono">(${ord.total} USD)</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-1">
                  <div>
                    <p className="text-xs font-semibold text-charcoal-800">{firstItemName} {ord.items.length > 1 ? `(+${ord.items.length - 1} more items)` : ''}</p>
                    <p className="text-[11px] text-charcoal-500">Tracking: <span className="font-mono text-champagne-700">{ord.trackingNumber || 'TRK-IN-PROGRESS'}</span></p>
                  </div>

                  <Link
                    to={`/account/orders/${ord.orderNumber}`}
                    className="px-4 py-2 bg-charcoal-900 hover:bg-charcoal-800 text-ivory-50 font-semibold rounded-xs text-xs uppercase tracking-wider transition-colors inline-flex items-center gap-1.5"
                  >
                    <span>View Full Order Details</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
