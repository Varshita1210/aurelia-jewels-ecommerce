import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag } from 'lucide-react';
import { useCartStore } from '../store/useCartStore';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';

export const CartPage: React.FC = () => {
  const navigate = useNavigate();
  const { items, removeItem, updateQuantity, getSubtotal, getDiscount, getShipping, getTax, getTotal } = useCartStore();

  const subtotal = getSubtotal();
  const discount = getDiscount();
  const shipping = getShipping();
  const tax = getTax();
  const total = getTotal();

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <EmptyState
          icon={<ShoppingBag className="w-8 h-8" />}
          title="Shopping bag is empty"
          description="Browse our fine handcrafted jewelry collection to select your favorite piece."
          actionText="Shop Now"
          onAction={() => navigate('/shop')}
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <h1 className="font-serif text-3xl font-light text-charcoal-900 border-b border-ivory-300 pb-4">
        Shopping Bag ({items.length})
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Cart Items List */}
        <div className="lg:col-span-2 divide-y divide-ivory-300">
          {items.map((item) => (
            <div key={item.id} className="py-6 flex gap-6 first:pt-0">
              <img
                src={item.product.images[0]?.url}
                alt={item.product.name}
                className="w-28 h-28 object-cover rounded-sm bg-ivory-200 border border-ivory-300"
              />
              <div className="flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start">
                    <Link
                      to={`/product/${item.product.id}`}
                      className="font-serif text-lg font-medium text-charcoal-900 hover:text-champagne-600 transition-colors"
                    >
                      {item.product.name}
                    </Link>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-charcoal-400 hover:text-rose-600 transition-colors p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-charcoal-500 mt-1">Material: {item.product.material}</p>
                  {item.selectedSize && <p className="text-xs text-charcoal-500">Size: {item.selectedSize}</p>}
                </div>

                <div className="flex justify-between items-center mt-4">
                  <div className="flex items-center border border-ivory-300 rounded-sm bg-ivory-100">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="p-1.5 hover:bg-ivory-200 text-charcoal-600"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-3 text-xs font-semibold text-charcoal-800">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="p-1.5 hover:bg-ivory-200 text-charcoal-600"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <span className="font-serif font-bold text-lg text-charcoal-900">
                    ${(item.product.price * item.quantity).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="p-6 bg-ivory-50 border border-ivory-300 rounded-sm space-y-6 h-fit shadow-luxury">
          <h3 className="font-serif text-xl font-semibold text-charcoal-900 border-b border-ivory-200 pb-3">
            Order Summary
          </h3>

          <div className="space-y-2 text-xs text-charcoal-600">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-semibold text-charcoal-900">${subtotal.toLocaleString()}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-700 font-medium">
                <span>Discount</span>
                <span>-${discount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Shipping</span>
              <span>{shipping === 0 ? <strong className="text-emerald-700">FREE</strong> : `$${shipping}`}</span>
            </div>
            <div className="flex justify-between">
              <span>Tax (5%)</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm font-serif font-bold text-charcoal-900 pt-3 border-t border-ivory-200">
              <span>Total</span>
              <span className="text-champagne-600 text-lg">${total.toFixed(2)}</span>
            </div>
          </div>

          <Button
            variant="gold"
            size="lg"
            fullWidth
            onClick={() => navigate('/checkout')}
            className="group"
          >
            <span>Proceed to Checkout</span>
            <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      </div>
    </div>
  );
};
