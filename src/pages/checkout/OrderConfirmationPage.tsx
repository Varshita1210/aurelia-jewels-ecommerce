import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Package, Truck, Calendar, MapPin, ArrowRight, UserPlus, ShoppingBag } from 'lucide-react';
import { orderService } from '../../services/orderService';
import { Order } from '../../types';
import { useAuthStore } from '../../store/useAuthStore';
import { Button } from '../../components/ui/Button';
import { formatINR } from '../../utils/formatters';

export const OrderConfirmationPage: React.FC = () => {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();

  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      if (!orderNumber) return;
      setIsLoading(true);
      const data = await orderService.getOrder(orderNumber);
      setOrder(data);
      setIsLoading(false);
    };

    fetchOrder();
    window.scrollTo(0, 0);
  }, [orderNumber]);

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-12 h-12 border-4 border-champagne-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs uppercase tracking-widest text-charcoal-500 font-semibold">Generating Insured Receipt...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-6">
        <h2 className="font-serif text-3xl font-normal text-charcoal-900">Order Not Found</h2>
        <p className="text-xs text-charcoal-500">We couldn't locate order #{orderNumber}.</p>
        <Button variant="primary" size="md" onClick={() => navigate('/shop')}>
          Return to Vault
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 animate-fade-in">
      {/* Success Hero Header */}
      <div className="bg-ivory-50 border border-champagne-300 rounded-sm p-8 text-center space-y-4 shadow-luxury">
        <div className="w-16 h-16 bg-champagne-100 text-champagne-700 rounded-full flex items-center justify-center mx-auto border border-champagne-300 shadow-xs">
          <CheckCircle2 className="w-8 h-8" />
        </div>

        <div className="space-y-1">
          <span className="text-xs uppercase tracking-[0.3em] text-champagne-600 font-semibold block">
            Order Confirmation
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-light text-charcoal-900">
            Thank You for Your Order
          </h1>
          <p className="text-xs text-charcoal-500 max-w-md mx-auto leading-relaxed pt-1">
            Your order <strong>#{order.orderNumber}</strong> has been successfully placed and is now being handcrafted in our vault.
          </p>
        </div>

        <div className="pt-2 text-xs text-charcoal-600 flex flex-wrap items-center justify-center gap-4 border-t border-ivory-200">
          <span>Confirmation email sent to: <strong className="text-charcoal-900">{order.customerEmail}</strong></span>
          <span>&bull;</span>
          <span>Status: <strong className="text-emerald-700 font-semibold">{order.status}</strong></span>
        </div>
      </div>

      {/* Guest Register CTA Callout */}
      {!isAuthenticated && (
        <div className="p-4 bg-champagne-50 border border-champagne-300 rounded-sm flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-3">
            <UserPlus className="w-6 h-6 text-champagne-700 flex-shrink-0" />
            <div>
              <h4 className="font-serif text-base font-semibold text-charcoal-900">Create an Account to Track Your Orders</h4>
              <p className="text-xs text-charcoal-600 font-light">Save your details for 1-click checkout and track real-time vault status.</p>
            </div>
          </div>
          <Button variant="gold" size="sm" onClick={() => navigate(`/register?email=${encodeURIComponent(order.customerEmail)}`)}>
            Create Account
          </Button>
        </div>
      )}

      {/* Order Details & Summary Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left: Items Breakdown */}
        <div className="md:col-span-2 bg-ivory-50 p-6 rounded-sm border border-ivory-300 shadow-xs space-y-4">
          <h3 className="font-serif text-xl font-semibold text-charcoal-900 border-b border-ivory-200 pb-3">Purchased Vault Items</h3>
          <div className="divide-y divide-ivory-200">
            {order.items.map((item) => (
              <div key={item.id} className="py-3 flex items-center justify-between gap-4 text-xs first:pt-0">
                <div className="flex items-center gap-3">
                  <img src={item.productImage} alt={item.productName} className="w-14 h-14 rounded-xs object-cover bg-ivory-200 border border-ivory-300" />
                  <div>
                    <p className="font-serif font-semibold text-charcoal-900 text-sm">{item.productName}</p>
                    <p className="text-charcoal-500">Qty: {item.quantity} {item.selectedSize ? `• Size: ${item.selectedSize}` : ''}</p>
                    {item.sku && <p className="text-[10px] text-charcoal-400 font-mono">SKU: {item.sku}</p>}
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-serif font-bold text-charcoal-900 text-sm">{formatINR(item.totalPrice)}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-ivory-300 pt-4 space-y-2 text-xs text-charcoal-600">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{formatINR(order.subtotal)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount</span>
                <span>-{formatINR(order.discount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Insured Shipping</span>
              <span>{order.shippingFee === 0 ? 'FREE' : formatINR(order.shippingFee)}</span>
            </div>
            <div className="flex justify-between">
              <span>Est. Tax (5%)</span>
              <span>{formatINR(order.tax)}</span>
            </div>
            <div className="flex justify-between items-baseline pt-2 border-t border-ivory-200 text-sm font-serif font-bold text-charcoal-900">
              <span>Total Paid</span>
              <span className="text-champagne-700 text-base">{formatINR(order.total)}</span>
            </div>
          </div>
        </div>

        {/* Right: Shipping & Action Panel */}
        <div className="space-y-6">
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

          <div className="bg-ivory-50 p-6 rounded-sm border border-ivory-300 shadow-xs space-y-3">
            <h4 className="font-serif text-lg font-semibold text-charcoal-900 border-b border-ivory-200 pb-2">Payment Details</h4>
            <div className="text-xs text-charcoal-700 space-y-1">
              <p>Method: <strong>{order.paymentMethod}</strong></p>
              <p>Status: <span className="text-emerald-700 font-semibold">{order.paymentStatus}</span></p>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            {isAuthenticated ? (
              <Button variant="primary" size="lg" fullWidth onClick={() => navigate('/account/orders')}>
                <Package className="w-4 h-4 mr-2" />
                <span>View in Order History</span>
              </Button>
            ) : (
              <Button variant="gold" size="lg" fullWidth onClick={() => navigate('/shop')}>
                <ShoppingBag className="w-4 h-4 mr-2" />
                <span>Continue Shopping</span>
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
