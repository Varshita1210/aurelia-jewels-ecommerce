import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, CheckCircle2, Lock, CreditCard } from 'lucide-react';
import { useCartStore } from '../store/useCartStore';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

export const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const { items, getTotal, clearCart } = useCartStore();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [formData, setFormData] = useState({
    fullName: 'Eleanor Vance',
    email: 'eleanor@example.com',
    phone: '+1 (555) 234-5678',
    street: '742 Fifth Avenue, Apt 12B',
    city: 'New York',
    state: 'NY',
    postalCode: '10019',
    country: 'United States',
    paymentMethod: 'Razorpay',
  });

  const [isProcessing, setIsProcessing] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);

  const total = getTotal();

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    setTimeout(() => {
      setIsProcessing(false);
      setOrderComplete(true);
      clearCart();
    }, 1500);
  };

  if (orderComplete) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-6 animate-fade-in">
        <div className="w-16 h-16 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <span className="text-xs uppercase tracking-[0.25em] text-champagne-600 font-semibold block">
          Order #AUR-98412 Confirmed
        </span>
        <h1 className="font-serif text-3xl font-normal text-charcoal-900">
          Thank you for your order, {formData.fullName}!
        </h1>
        <p className="text-xs text-charcoal-500 max-w-md mx-auto leading-relaxed">
          We have dispatched an email confirmation with your order receipt and tracking link. Your insured jewelry package is being hand-prepared.
        </p>
        <Button variant="primary" size="lg" onClick={() => navigate('/account')}>
          View Order Status
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="text-center space-y-2">
        <span className="text-xs uppercase tracking-[0.25em] text-champagne-600 font-semibold">
          Encrypted 256-Bit SSL Checkout
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-light text-charcoal-900">
          Complete Your Purchase
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Step Forms */}
        <form onSubmit={handlePlaceOrder} className="lg:col-span-2 space-y-8">
          {/* Contact & Address */}
          <div className="bg-ivory-50 p-6 rounded-sm border border-ivory-300 space-y-4">
            <h3 className="font-serif text-xl font-semibold text-charcoal-900 border-b border-ivory-200 pb-3 flex items-center gap-2">
              <span>1. Shipping & Contact Information</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Full Name"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                required
              />
              <Input
                label="Email Address"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
              <Input
                label="Phone Number"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                required
              />
              <Input
                label="Street Address"
                value={formData.street}
                onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                required
              />
              <Input
                label="City"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                required
              />
              <Input
                label="State / Province"
                value={formData.state}
                onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                required
              />
              <Input
                label="Postal Code"
                value={formData.postalCode}
                onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                required
              />
              <Input
                label="Country"
                value={formData.country}
                onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                required
              />
            </div>
          </div>

          {/* Payment Selection */}
          <div className="bg-ivory-50 p-6 rounded-sm border border-ivory-300 space-y-4">
            <h3 className="font-serif text-xl font-semibold text-charcoal-900 border-b border-ivory-200 pb-3">
              2. Payment Method
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { id: 'Razorpay', label: 'Razorpay (India / Cards / UPI / NetBanking)' },
                { id: 'Stripe', label: 'Stripe (International Cards / Apple Pay)' },
                { id: 'COD', label: 'Cash on Delivery (COD)' },
              ].map((pm) => (
                <label
                  key={pm.id}
                  className={`
                    p-4 rounded-sm border cursor-pointer flex flex-col justify-between transition-all text-xs font-semibold
                    ${formData.paymentMethod === pm.id ? 'bg-champagne-50 border-champagne-400 text-champagne-900' : 'bg-ivory-100 border-ivory-300 text-charcoal-700'}
                  `}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={pm.id}
                    checked={formData.paymentMethod === pm.id}
                    onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                    className="sr-only"
                  />
                  <span>{pm.label}</span>
                </label>
              ))}
            </div>
          </div>

          <Button
            type="submit"
            variant="gold"
            size="lg"
            fullWidth
            isLoading={isProcessing}
          >
            <Lock className="w-4 h-4 mr-2" />
            <span>Pay & Confirm Order (${total.toFixed(2)})</span>
          </Button>
        </form>

        {/* Mini Summary */}
        <div className="bg-ivory-50 p-6 rounded-sm border border-ivory-300 space-y-4 h-fit">
          <h4 className="font-serif text-lg font-semibold text-charcoal-900 border-b border-ivory-200 pb-2">
            Bag Items ({items.length})
          </h4>
          <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.id} className="flex gap-3 text-xs">
                <img src={item.product.images[0]?.url} alt="" className="w-12 h-12 rounded-xs object-cover" />
                <div className="flex-1">
                  <p className="font-medium text-charcoal-800 line-clamp-1">{item.product.name}</p>
                  <p className="text-charcoal-500">Qty: {item.quantity}</p>
                  <p className="font-semibold text-charcoal-900">${(item.product.price * item.quantity).toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-ivory-200 text-sm font-serif font-bold text-charcoal-900 flex justify-between">
            <span>Total Payable</span>
            <span className="text-champagne-600 text-base">${total.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
