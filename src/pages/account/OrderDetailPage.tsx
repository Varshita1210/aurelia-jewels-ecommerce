import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, ArrowLeft, MapPin } from 'lucide-react';
import { orderService } from '../../services/orderService';
import { Order } from '../../types';
import { Badge } from '../../components/ui/Badge';
import { formatINR } from '../../utils/formatters';

export const OrderDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      if (!id) return;
      setIsLoading(true);
      const data = await orderService.getOrder(id);
      setOrder(data);
      setIsLoading(false);
    };

    fetchOrder();
    window.scrollTo(0, 0);
  }, [id]);

  if (isLoading) {
    return <div className="py-12 text-center text-xs text-charcoal-400">Fetching order breakdown...</div>;
  }

  if (!order) {
    return (
      <div className="py-12 text-center space-y-4">
        <h3 className="font-serif text-2xl text-charcoal-900">Order Not Found</h3>
        <Link to="/account/orders" className="text-xs text-champagne-600 underline">Return to Order History</Link>
      </div>
    );
  }

  const steps = ['Order Placed', 'Confirmed', 'Processing', 'Shipped', 'Delivered'];
  const currentStepIndex = steps.indexOf(order.status) !== -1 ? steps.indexOf(order.status) : 1;

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-ivory-300 pb-4">
        <div>
          <Link to="/account/orders" className="text-xs text-champagne-600 font-semibold hover:underline inline-flex items-center gap-1 mb-2">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Order History
          </Link>
          <div className="flex items-center gap-3">
            <h2 className="font-serif text-3xl font-normal text-charcoal-900">Order #{order.orderNumber}</h2>
            <Badge variant="stock">{order.status}</Badge>
          </div>
          <p className="text-xs text-charcoal-500 mt-1">
            Placed on {order.createdAt} &bull; Tracking: <strong className="font-mono text-champagne-700">{order.trackingNumber || 'TRK-98412093-US'}</strong>
          </p>
        </div>
      </div>

      {/* Visual Progress Stepper */}
      <div className="bg-ivory-50 p-6 rounded-sm border border-ivory-300 shadow-xs space-y-4">
        <h4 className="text-xs uppercase tracking-widest font-semibold text-charcoal-500">Delivery Timeline</h4>
        <div className="relative flex items-center justify-between">
          <div className="absolute top-1/2 left-0 right-0 h-1 bg-ivory-300 -translate-y-1/2 z-0" />
          <div
            className="absolute top-1/2 left-0 h-1 bg-champagne-500 -translate-y-1/2 z-0 transition-all duration-500"
            style={{ width: `${(currentStepIndex / (steps.length - 1)) * 100}%` }}
          />

          {steps.map((step, idx) => {
            const isCompleted = idx <= currentStepIndex;
            return (
              <div key={step} className="relative z-10 flex flex-col items-center gap-2">
                <div
                  className={`
                    w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors
                    ${isCompleted ? 'bg-champagne-500 text-ivory-50 shadow-xs' : 'bg-ivory-200 text-charcoal-400 border border-ivory-300'}
                  `}
                >
                  {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                </div>
                <span className={`text-[11px] font-medium hidden sm:inline ${isCompleted ? 'text-charcoal-900 font-semibold' : 'text-charcoal-400'}`}>
                  {step}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-ivory-50 p-6 rounded-sm border border-ivory-300 shadow-xs space-y-4">
          <h3 className="font-serif text-xl font-semibold text-charcoal-900 border-b border-ivory-200 pb-3">Purchased Items</h3>
          <div className="divide-y divide-ivory-200">
            {order.items.map((item) => (
              <div key={item.id} className="py-4 flex gap-4 first:pt-0">
                <img src={item.productImage} alt={item.productName} className="w-20 h-20 rounded-xs object-cover bg-ivory-200 border border-ivory-300" />
                <div className="flex-1 flex justify-between items-center">
                  <div>
                    <h4 className="font-serif font-semibold text-charcoal-900 text-base">{item.productName}</h4>
                    <p className="text-xs text-charcoal-500 mt-0.5">Qty: {item.quantity} {item.selectedSize ? `• Size: ${item.selectedSize}` : ''}</p>
                    {item.sku && <p className="text-[10px] text-charcoal-400 font-mono">SKU: {item.sku}</p>}
                  </div>
                  <div className="text-right">
                    <span className="font-serif font-bold text-base text-charcoal-900">{formatINR(item.totalPrice)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-ivory-50 p-6 rounded-sm border border-ivory-300 shadow-xs space-y-4">
            <h4 className="font-serif text-lg font-semibold text-charcoal-900 border-b border-ivory-200 pb-2">Invoice Summary</h4>
            <div className="space-y-2 text-xs text-charcoal-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatINR(order.subtotal)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Discount</span>
                  <span>-{formatINR(order.discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>{order.shippingFee === 0 ? 'FREE' : formatINR(order.shippingFee)}</span>
              </div>
              <div className="flex justify-between">
                <span>Est. Tax</span>
                <span>{formatINR(order.tax)}</span>
              </div>
              <div className="flex justify-between text-sm font-serif font-bold text-charcoal-900 pt-3 border-t border-ivory-200">
                <span>Total Paid</span>
                <span className="text-champagne-600 text-base">{formatINR(order.total)}</span>
              </div>
            </div>
          </div>

          <div className="bg-ivory-50 p-6 rounded-sm border border-ivory-300 shadow-xs space-y-3">
            <h4 className="font-serif text-lg font-semibold text-charcoal-900 border-b border-ivory-200 pb-2 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-champagne-600" />
              <span>Shipping Address</span>
            </h4>
            <div className="text-xs text-charcoal-700 leading-relaxed">
              <p className="font-semibold">{order.shippingAddress.name}</p>
              <p>{order.shippingAddress.street}</p>
              <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}</p>
              <p>{order.shippingAddress.country}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
