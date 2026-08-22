import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingBag, Trash2, Plus, Minus, ArrowRight, Tag } from 'lucide-react';
import { Drawer } from '../ui/Drawer';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { EmptyState } from '../ui/EmptyState';
import { useCartStore } from '../../store/useCartStore';
import { MOCK_COUPONS } from '../../data/mockData';

export const CartDrawer: React.FC = () => {
  const navigate = useNavigate();
  const {
    isOpen,
    closeCart,
    items,
    removeItem,
    updateQuantity,
    getSubtotal,
    getDiscount,
    getShipping,
    getTax,
    getTotal,
    appliedCoupon,
    applyCoupon,
  } = useCartStore();

  const [couponCode, setCouponCode] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');

  const subtotal = getSubtotal();
  const discount = getDiscount();
  const shipping = getShipping();
  const tax = getTax();
  const total = getTotal();

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    setCouponSuccess('');

    if (!couponCode.trim()) return;

    const found = MOCK_COUPONS.find(
      (c) => c.code.toLowerCase() === couponCode.trim().toLowerCase() && c.isActive
    );

    if (!found) {
      setCouponError('Invalid coupon code.');
      return;
    }

    if (found.minOrderValue && subtotal < found.minOrderValue) {
      setCouponError(`Minimum order amount of $${found.minOrderValue} required.`);
      return;
    }

    applyCoupon(found);
    setCouponSuccess(`Coupon '${found.code}' applied successfully!`);
    setCouponCode('');
  };

  const handleProceedToCheckout = () => {
    closeCart();
    navigate('/checkout');
  };

  return (
    <Drawer
      isOpen={isOpen}
      onClose={closeCart}
      title="Shopping Bag"
      subtitle={`${items.length} ${items.length === 1 ? 'item' : 'items'} selected`}
      footer={
        items.length > 0 ? (
          <div className="flex flex-col gap-3">
            {/* Coupon Code Section */}
            {!appliedCoupon ? (
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <Input
                  placeholder="Enter Promo Code"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="text-xs py-2"
                />
                <Button type="submit" variant="secondary" size="sm">
                  Apply
                </Button>
              </form>
            ) : (
              <div className="flex items-center justify-between text-xs bg-champagne-50 border border-champagne-200 p-2.5 rounded-sm">
                <div className="flex items-center gap-1.5 text-champagne-800 font-medium">
                  <Tag className="w-3.5 h-3.5" />
                  <span>Coupon: <strong>{appliedCoupon.code}</strong></span>
                </div>
                <button
                  onClick={() => applyCoupon(null)}
                  className="text-rose-600 hover:underline text-[11px]"
                >
                  Remove
                </button>
              </div>
            )}

            {couponError && <p className="text-xs text-rose-600">{couponError}</p>}
            {couponSuccess && <p className="text-xs text-emerald-700">{couponSuccess}</p>}

            {/* Calculations */}
            <div className="space-y-1.5 text-xs text-charcoal-600 pt-2 border-t border-ivory-300">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-charcoal-800">${subtotal.toLocaleString()}</span>
              </div>

              {discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Discount</span>
                  <span>-${discount.toFixed(2)}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Shipping</span>
                <span>{shipping === 0 ? <span className="text-emerald-700 font-medium">FREE</span> : `$${shipping}`}</span>
              </div>

              <div className="flex justify-between">
                <span>Est. Tax (5%)</span>
                <span>${tax.toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-sm font-serif font-semibold text-charcoal-900 pt-2 border-t border-ivory-300">
                <span>Total</span>
                <span className="text-base text-champagne-600">${total.toFixed(2)}</span>
              </div>
            </div>

            <Button
              variant="primary"
              size="lg"
              fullWidth
              className="mt-2 group"
              onClick={handleProceedToCheckout}
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </div>
        ) : null
      }
    >
      {items.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="w-8 h-8" />}
          title="Your bag is empty"
          description="Explore our fine handcrafted jewelry collections to find your perfect timeless piece."
          actionText="Browse Collection"
          onAction={() => {
            closeCart();
            navigate('/shop');
          }}
        />
      ) : (
        <div className="divide-y divide-ivory-300">
          {items.map((item) => (
            <div key={item.id} className="py-4 flex gap-4 first:pt-0">
              <img
                src={item.product.images[0]?.url}
                alt={item.product.name}
                className="w-20 h-20 object-cover rounded-sm bg-ivory-200"
              />
              <div className="flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start">
                    <h4 className="font-serif font-medium text-charcoal-800 text-sm hover:text-champagne-600 transition-colors">
                      {item.product.name}
                    </h4>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-charcoal-400 hover:text-rose-600 transition-colors p-1"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-xs text-charcoal-500 mt-0.5">
                    Material: {item.product.material}
                  </p>
                  {item.selectedSize && (
                    <p className="text-xs text-charcoal-500">Size: {item.selectedSize}</p>
                  )}
                </div>

                <div className="flex justify-between items-center mt-2">
                  <div className="flex items-center border border-ivory-300 rounded-sm bg-ivory-100">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="p-1 hover:bg-ivory-200 text-charcoal-600 transition-colors"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="px-2 text-xs font-semibold text-charcoal-800">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="p-1 hover:bg-ivory-200 text-charcoal-600 transition-colors"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  <span className="font-serif font-semibold text-charcoal-900 text-sm">
                    ${(item.product.price * item.quantity).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Drawer>
  );
};
