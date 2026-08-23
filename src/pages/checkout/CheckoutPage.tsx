import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  CheckCircle2,
  Lock,
  Truck,
  CreditCard,
  User,
  MapPin,
  ChevronRight,
  ArrowLeft,
  AlertCircle,
  ShieldCheck,
  Tag,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useCartStore } from '../../store/useCartStore';
import { useAuthStore } from '../../store/useAuthStore';
import { paymentService } from '../../services/paymentService';
import { orderService } from '../../services/orderService';
import { Address, PaymentMethod, DeliveryMethodOption } from '../../types';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { formatINR, formatCurrency } from '../../utils/formatters';
import { toast } from '../../store/useToastStore';

declare global {
  interface Window {
    Razorpay: any;
  }
}

export const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();

  const {
    items: cartItems,
    coupon,
    getSubtotal,
    getDiscountAmount,
    getTaxAmount,
    getTotal,
    clearCart,
  } = useCartStore();

  const { user, isAuthenticated } = useAuthStore();

  const [activeStep, setActiveStep] = useState<1 | 2 | 3 | 4>(1);

  // Step 1: Contact Info
  const [contactInfo, setContactInfo] = useState({
    firstName: user?.firstName || user?.name.split(' ')[0] || '',
    lastName: user?.lastName || user?.name.split(' ').slice(1).join(' ') || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });

  // Step 2: Shipping Address & Delivery Method
  const defaultUserAddr = user?.addresses?.find((a) => a.isDefault) || user?.addresses?.[0];
  const [selectedSavedAddrId, setSelectedSavedAddrId] = useState<string>(defaultUserAddr?.id || 'new');

  const [shippingAddress, setShippingAddress] = useState<Address>({
    id: defaultUserAddr?.id || 'addr-new',
    name: defaultUserAddr?.name || (user?.name || ''),
    phone: defaultUserAddr?.phone || (user?.phone || ''),
    street: defaultUserAddr?.street || '',
    city: defaultUserAddr?.city || '',
    state: defaultUserAddr?.state || '',
    postalCode: defaultUserAddr?.postalCode || '',
    country: defaultUserAddr?.country || 'United States',
    isDefault: true,
  });

  const deliveryOptions: DeliveryMethodOption[] = [
    {
      id: 'standard',
      name: 'Standard Insured Delivery',
      estimatedDays: '5–7 business days',
      price: getSubtotal() >= 60 ? 0 : 15,
    },
    {
      id: 'express',
      name: 'Express Vault Priority',
      estimatedDays: '2–3 business days',
      price: 30,
    },
  ];

  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethodOption>(deliveryOptions[0]);

  // Step 3: Payment Method
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Razorpay');

  // States
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isProcessingOrder, setIsProcessingOrder] = useState(false);
  const [paymentError, setPaymentError] = useState('');

  // Dynamically Load Razorpay SDK Script
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  // Cart Validation
  useEffect(() => {
    if (cartItems.length === 0) {
      navigate('/cart');
    }
  }, [cartItems, navigate]);

  // Sync saved address selection
  useEffect(() => {
    if (selectedSavedAddrId !== 'new' && user?.addresses) {
      const match = user.addresses.find((a) => a.id === selectedSavedAddrId);
      if (match) setShippingAddress(match);
    }
  }, [selectedSavedAddrId, user]);

  // Dynamic estimated delivery date calculation
  const getEstimatedDeliveryDate = () => {
    const today = new Date();
    const startDays = deliveryMethod.id === 'express' ? 2 : 5;
    const endDays = deliveryMethod.id === 'express' ? 3 : 7;

    const startDate = new Date(today);
    startDate.setDate(today.getDate() + startDays);

    const endDate = new Date(today);
    endDate.setDate(today.getDate() + endDays);

    const formatOptions: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
    return `${startDate.toLocaleDateString('en-US', formatOptions)} – ${endDate.toLocaleDateString('en-US', formatOptions)}`;
  };

  // Step Validations
  const validateStep1 = () => {
    const errs: { [key: string]: string } = {};
    if (!contactInfo.firstName.trim()) errs.firstName = 'First name is required.';
    if (!contactInfo.lastName.trim()) errs.lastName = 'Last name is required.';
    if (!contactInfo.email.trim()) {
      errs.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactInfo.email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }
    if (!contactInfo.phone.trim()) errs.phone = 'Phone number is required.';

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateStep2 = () => {
    const errs: { [key: string]: string } = {};
    if (!shippingAddress.name.trim()) errs.addrName = 'Recipient name is required.';
    if (!shippingAddress.street.trim()) errs.street = 'Street address is required.';
    if (!shippingAddress.city.trim()) errs.city = 'City is required.';
    if (!shippingAddress.state.trim()) errs.state = 'State / Province is required.';
    if (!shippingAddress.postalCode.trim()) errs.postalCode = 'Postal code is required.';

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNextStep = () => {
    if (activeStep === 1 && validateStep1()) setActiveStep(2);
    else if (activeStep === 2 && validateStep2()) setActiveStep(3);
    else if (activeStep === 3) setActiveStep(4);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Calculate Grand Total including selected Delivery Fee and COD Fee
  const subtotal = getSubtotal();
  const discount = getDiscountAmount();
  const tax = getTaxAmount();
  const shippingFee = deliveryMethod.price;
  const codFee = paymentMethod === 'Cash on Delivery' ? 5 : 0;
  const grandTotal = Math.max(0, subtotal - discount + shippingFee + tax + codFee);

  // Final Order Placement & Razorpay Payment Handler
  const handlePlaceOrder = async () => {
    setPaymentError('');
    setIsProcessingOrder(true);

    try {
      // 1. Create Base Order Record in Database
      const newOrder = await orderService.createOrder({
        userId: user?.id,
        guestCustomer: !isAuthenticated,
        contactInformation: contactInfo,
        shippingAddress,
        deliveryMethod,
        paymentMethod,
        items: cartItems.map((item) => ({
          product: item.product,
          quantity: item.quantity,
          selectedSize: item.selectedSize,
        })),
        subtotal,
        discount,
        shippingFee: shippingFee + codFee,
        tax,
        total: grandTotal,
        couponCode: coupon?.code,
      });

      // 2. Handle Cash on Delivery (COD) Flow
      if (paymentMethod === 'Cash on Delivery') {
        clearCart();
        toast.success('Order Received!', `Your Cash on Delivery order #${newOrder.orderNumber} has been placed.`);
        navigate(`/order-confirmation/${newOrder.orderNumber}`);
        return;
      }

      // 3. Handle Razorpay Online Payment Flow
      const rzpRes = await paymentService.createRazorpayOrder(newOrder.id);
      if (!rzpRes.success || !rzpRes.data) {
        setPaymentError(rzpRes.message || 'Could not initialize Razorpay payment order.');
        setIsProcessingOrder(false);
        return;
      }

      const { razorpayOrderId, amount, currency, keyId } = rzpRes.data;

      // Handle fallback/test mode if window.Razorpay SDK is unavailable
      if (!window.Razorpay) {
        // Fallback test verification
        const verifyRes = await paymentService.verifyPayment({
          razorpayOrderId,
          razorpayPaymentId: `pay_mock_${Date.now()}`,
          razorpaySignature: 'mock_signature_dev',
        });

        if (verifyRes.success) {
          clearCart();
          toast.success('Payment Confirmed', 'Payment verified successfully.');
          navigate(`/order-confirmation/${newOrder.orderNumber}`);
        } else {
          setPaymentError(verifyRes.message || 'Payment verification failed.');
        }
        setIsProcessingOrder(false);
        return;
      }

      // Launch Razorpay Checkout Modal
      const options = {
        key: keyId,
        amount: amount, // In Paise
        currency: currency,
        name: 'Aurelia Jewels',
        description: `Order #${newOrder.orderNumber}`,
        image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=200',
        order_id: razorpayOrderId,
        prefill: {
          name: `${contactInfo.firstName} ${contactInfo.lastName}`,
          email: contactInfo.email,
          contact: contactInfo.phone,
        },
        theme: {
          color: '#d4af37',
        },
        handler: async (response: any) => {
          setIsProcessingOrder(true);
          const verifyRes = await paymentService.verifyPayment({
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
          });

          if (verifyRes.success) {
            clearCart();
            toast.success('Payment Verified', 'Your order has been paid and confirmed!');
            navigate(`/order-confirmation/${newOrder.orderNumber}`);
          } else {
            setPaymentError(verifyRes.message || 'Server signature verification failed.');
            setIsProcessingOrder(false);
          }
        },
        modal: {
          ondismiss: () => {
            setIsProcessingOrder(false);
            setPaymentError('Payment window closed. You can retry payment anytime.');
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (response: any) => {
        setIsProcessingOrder(false);
        setPaymentError(`Payment Failed: ${response.error?.description || 'Transaction declined'}`);
      });
      rzp.open();
    } catch (err: any) {
      setPaymentError(err.message || 'An error occurred while creating your order. Please try again.');
      setIsProcessingOrder(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Step Stepper Progress Header */}
      <div className="flex items-center justify-between border-b border-ivory-300 pb-4 text-xs font-semibold uppercase tracking-wider">
        {[
          { num: 1, title: 'Contact' },
          { num: 2, title: 'Delivery & Address' },
          { num: 3, title: 'Payment' },
          { num: 4, title: 'Review & Place Order' },
        ].map((s) => {
          const isDone = activeStep > s.num;
          const isCurrent = activeStep === s.num;
          return (
            <button
              key={s.num}
              onClick={() => {
                if (isDone) setActiveStep(s.num as any);
              }}
              disabled={!isDone && !isCurrent}
              className={`
                flex items-center gap-2 transition-colors
                ${isCurrent ? 'text-champagne-700 font-bold border-b-2 border-champagne-600 pb-1' : isDone ? 'text-charcoal-900 cursor-pointer' : 'text-charcoal-400 opacity-60'}
              `}
            >
              <span
                className={`
                  w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono
                  ${isCurrent ? 'bg-champagne-600 text-ivory-50' : isDone ? 'bg-charcoal-900 text-ivory-50' : 'bg-ivory-300 text-charcoal-600'}
                `}
              >
                {isDone ? <CheckCircle2 className="w-3.5 h-3.5" /> : s.num}
              </span>
              <span className="hidden sm:inline">{s.title}</span>
            </button>
          );
        })}
      </div>

      {/* Main 2-Column Checkout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Left Column: Interactive 4-Step Form */}
        <div className="lg:col-span-7 space-y-6">
          {paymentError && (
            <div className="p-4 bg-rose-50 border border-rose-300 rounded-sm text-rose-800 text-xs space-y-2 animate-fade-in">
              <div className="flex items-center gap-2 font-semibold">
                <AlertCircle className="w-4 h-4 text-rose-600" />
                <span>Payment Notice</span>
              </div>
              <p>{paymentError}</p>
            </div>
          )}

          {/* STEP 1: Contact Information */}
          <div className={`bg-ivory-50 p-6 rounded-sm border ${activeStep === 1 ? 'border-champagne-400 ring-1 ring-champagne-300 shadow-luxury' : 'border-ivory-300 opacity-90'}`}>
            <div className="flex items-center justify-between border-b border-ivory-200 pb-3 mb-4">
              <h3 className="font-serif text-xl font-semibold text-charcoal-900 flex items-center gap-2">
                <User className="w-5 h-5 text-champagne-600" />
                <span>1. Contact Information</span>
              </h3>
              {activeStep > 1 && (
                <button onClick={() => setActiveStep(1)} className="text-xs font-semibold text-champagne-600 hover:underline">
                  Edit
                </button>
              )}
            </div>

            {activeStep === 1 ? (
              <div className="space-y-4">
                {!isAuthenticated && (
                  <p className="text-xs text-charcoal-500 bg-champagne-50 p-3 rounded-xs border border-champagne-200">
                    Checking out as <strong>Guest</strong>. Already have an account?{' '}
                    <Link to={`/login?redirect=/checkout`} className="text-champagne-700 font-semibold underline">
                      Sign In Here
                    </Link>
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="First Name *"
                    value={contactInfo.firstName}
                    onChange={(e) => setContactInfo({ ...contactInfo, firstName: e.target.value })}
                    error={errors.firstName}
                    required
                  />
                  <Input
                    label="Last Name *"
                    value={contactInfo.lastName}
                    onChange={(e) => setContactInfo({ ...contactInfo, lastName: e.target.value })}
                    error={errors.lastName}
                    required
                  />
                </div>

                <Input
                  label="Email Address (Order confirmation will be sent here) *"
                  type="email"
                  value={contactInfo.email}
                  onChange={(e) => setContactInfo({ ...contactInfo, email: e.target.value })}
                  error={errors.email}
                  required
                />

                <Input
                  label="Phone Number (For insured delivery updates) *"
                  type="tel"
                  value={contactInfo.phone}
                  onChange={(e) => setContactInfo({ ...contactInfo, phone: e.target.value })}
                  error={errors.phone}
                  required
                />

                <Button variant="gold" size="lg" fullWidth onClick={handleNextStep}>
                  <span>Continue to Shipping & Delivery</span>
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            ) : (
              <div className="text-xs text-charcoal-700 font-light">
                <p className="font-semibold">{contactInfo.firstName} {contactInfo.lastName}</p>
                <p>{contactInfo.email} &bull; {contactInfo.phone}</p>
              </div>
            )}
          </div>

          {/* STEP 2: Delivery & Shipping Address */}
          <div className={`bg-ivory-50 p-6 rounded-sm border ${activeStep === 2 ? 'border-champagne-400 ring-1 ring-champagne-300 shadow-luxury' : 'border-ivory-300 opacity-90'}`}>
            <div className="flex items-center justify-between border-b border-ivory-200 pb-3 mb-4">
              <h3 className="font-serif text-xl font-semibold text-charcoal-900 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-champagne-600" />
                <span>2. Delivery Address & Shipping Method</span>
              </h3>
              {activeStep > 2 && (
                <button onClick={() => setActiveStep(2)} className="text-xs font-semibold text-champagne-600 hover:underline">
                  Edit
                </button>
              )}
            </div>

            {activeStep === 2 ? (
              <div className="space-y-6">
                {isAuthenticated && user?.addresses && user.addresses.length > 0 && (
                  <div className="space-y-3">
                    <label className="text-xs uppercase tracking-wider font-semibold text-charcoal-800 block">
                      Select Saved Address
                    </label>
                    <div className="space-y-2">
                      {user.addresses.map((addr) => (
                        <label
                          key={addr.id}
                          className={`
                            flex items-start gap-3 p-3 rounded-sm border cursor-pointer transition-colors text-xs
                            ${selectedSavedAddrId === addr.id ? 'bg-champagne-50 border-champagne-400 font-medium' : 'bg-ivory-100 border-ivory-300 hover:border-champagne-300'}
                          `}
                        >
                          <input
                            type="radio"
                            name="savedAddr"
                            checked={selectedSavedAddrId === addr.id}
                            onChange={() => setSelectedSavedAddrId(addr.id)}
                            className="mt-0.5 text-champagne-600 focus:ring-champagne-400"
                          />
                          <div>
                            <span className="font-semibold text-charcoal-900">{addr.name}</span>
                            <p className="text-charcoal-600">{addr.street}, {addr.city}, {addr.state} {addr.postalCode}</p>
                          </div>
                        </label>
                      ))}

                      <label
                        className={`
                          flex items-center gap-2 p-3 rounded-sm border cursor-pointer transition-colors text-xs font-semibold
                          ${selectedSavedAddrId === 'new' ? 'bg-champagne-50 border-champagne-400 text-champagne-900' : 'bg-ivory-100 border-ivory-300 text-charcoal-800'}
                        `}
                      >
                        <input
                          type="radio"
                          name="savedAddr"
                          checked={selectedSavedAddrId === 'new'}
                          onChange={() => setSelectedSavedAddrId('new')}
                          className="text-champagne-600 focus:ring-champagne-400"
                        />
                        <span>Enter a new shipping address</span>
                      </label>
                    </div>
                  </div>
                )}

                {(selectedSavedAddrId === 'new' || !isAuthenticated) && (
                  <div className="space-y-4 border-t border-ivory-200 pt-4">
                    <Input
                      label="Full Recipient Name *"
                      value={shippingAddress.name}
                      onChange={(e) => setShippingAddress({ ...shippingAddress, name: e.target.value })}
                      error={errors.addrName}
                      required
                    />

                    <Input
                      label="Street Address / Building / Suite *"
                      value={shippingAddress.street}
                      onChange={(e) => setShippingAddress({ ...shippingAddress, street: e.target.value })}
                      error={errors.street}
                      required
                    />

                    <div className="grid grid-cols-2 gap-4">
                      <Input
                        label="City *"
                        value={shippingAddress.city}
                        onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                        error={errors.city}
                        required
                      />
                      <Input
                        label="State / Province *"
                        value={shippingAddress.state}
                        onChange={(e) => setShippingAddress({ ...shippingAddress, state: e.target.value })}
                        error={errors.state}
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <Input
                        label="Postal Code *"
                        value={shippingAddress.postalCode}
                        onChange={(e) => setShippingAddress({ ...shippingAddress, postalCode: e.target.value })}
                        error={errors.postalCode}
                        required
                      />
                      <Input
                        label="Country *"
                        value={shippingAddress.country}
                        onChange={(e) => setShippingAddress({ ...shippingAddress, country: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-3 pt-4 border-t border-ivory-200">
                  <label className="text-xs uppercase tracking-wider font-semibold text-charcoal-900 block flex items-center gap-1.5">
                    <Truck className="w-4 h-4 text-champagne-600" />
                    <span>Select Delivery Speed</span>
                  </label>
                  <div className="space-y-2">
                    {deliveryOptions.map((opt) => (
                      <label
                        key={opt.id}
                        className={`
                          flex items-center justify-between p-3.5 rounded-sm border cursor-pointer transition-colors text-xs
                          ${deliveryMethod.id === opt.id ? 'bg-champagne-50 border-champagne-400 font-semibold text-champagne-900' : 'bg-ivory-100 border-ivory-300 text-charcoal-800'}
                        `}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="deliveryMethod"
                            checked={deliveryMethod.id === opt.id}
                            onChange={() => setDeliveryMethod(opt)}
                            className="text-champagne-600 focus:ring-champagne-400"
                          />
                          <div>
                            <p className="font-semibold text-charcoal-900">{opt.name}</p>
                            <p className="text-charcoal-500 font-normal">{opt.estimatedDays}</p>
                          </div>
                        </div>
                        <span className="font-serif font-bold text-sm">
                          {opt.price === 0 ? 'FREE' : formatINR(opt.price)}
                        </span>
                      </label>
                    ))}
                  </div>

                  <div className="p-3 bg-champagne-100/60 rounded-xs border border-champagne-300 text-xs text-champagne-900 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-champagne-600 flex-shrink-0" />
                    <span>Estimated Arrival Date: <strong>{getEstimatedDeliveryDate()}</strong></span>
                  </div>
                </div>

                <Button variant="gold" size="lg" fullWidth onClick={handleNextStep}>
                  <span>Continue to Payment Selection</span>
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            ) : activeStep > 2 ? (
              <div className="text-xs text-charcoal-700 font-light space-y-1">
                <p className="font-semibold">{shippingAddress.name}</p>
                <p>{shippingAddress.street}, {shippingAddress.city}, {shippingAddress.state} {shippingAddress.postalCode}</p>
                <p className="text-champagne-700 font-medium pt-1">&bull; {deliveryMethod.name} ({deliveryMethod.estimatedDays})</p>
              </div>
            ) : null}
          </div>

          {/* STEP 3: Payment Method */}
          <div className={`bg-ivory-50 p-6 rounded-sm border ${activeStep === 3 ? 'border-champagne-400 ring-1 ring-champagne-300 shadow-luxury' : 'border-ivory-300 opacity-90'}`}>
            <div className="flex items-center justify-between border-b border-ivory-200 pb-3 mb-4">
              <h3 className="font-serif text-xl font-semibold text-charcoal-900 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-champagne-600" />
                <span>3. Payment Gateway Selection</span>
              </h3>
              {activeStep > 3 && (
                <button onClick={() => setActiveStep(3)} className="text-xs font-semibold text-champagne-600 hover:underline">
                  Edit
                </button>
              )}
            </div>

            {activeStep === 3 ? (
              <div className="space-y-4">
                <div className="space-y-2">
                  {[
                    { id: 'Razorpay', label: 'Razorpay Secure Checkout (UPI, Netbanking, Cards)', desc: 'Instant verification via official Razorpay gateway' },
                    { id: 'Cash on Delivery', label: 'Cash on Delivery (COD)', desc: 'Pay with cash upon delivery (+₹400 / $5 handling fee)' },
                  ].map((pm) => (
                    <label
                      key={pm.id}
                      className={`
                        flex items-start gap-3 p-3.5 rounded-sm border cursor-pointer transition-colors text-xs
                        ${paymentMethod === pm.id ? 'bg-champagne-50 border-champagne-400 font-semibold text-champagne-900' : 'bg-ivory-100 border-ivory-300 text-charcoal-800'}
                      `}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === pm.id}
                        onChange={() => setPaymentMethod(pm.id as PaymentMethod)}
                        className="mt-0.5 text-champagne-600 focus:ring-champagne-400"
                      />
                      <div>
                        <span className="font-semibold text-charcoal-900 block">{pm.label}</span>
                        <span className="text-charcoal-500 text-[11px] font-normal">{pm.desc}</span>
                      </div>
                    </label>
                  ))}
                </div>

                <Button variant="gold" size="lg" fullWidth onClick={handleNextStep}>
                  <span>Proceed to Final Order Review</span>
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            ) : activeStep > 3 ? (
              <div className="text-xs text-charcoal-700 font-medium">
                <span>Selected Gateway: <strong>{paymentMethod}</strong></span>
              </div>
            ) : null}
          </div>

          {/* STEP 4: Order Review & Placement */}
          {activeStep === 4 && (
            <div className="bg-ivory-50 p-6 rounded-sm border-2 border-champagne-400 shadow-luxury space-y-6 animate-fade-in">
              <h3 className="font-serif text-2xl font-semibold text-charcoal-900 border-b border-ivory-300 pb-3">
                4. Final Order Review
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-charcoal-700 bg-ivory-100 p-4 rounded-sm border border-ivory-200">
                <div>
                  <span className="font-bold text-charcoal-900 block uppercase tracking-wider mb-1">Contact:</span>
                  <p>{contactInfo.firstName} {contactInfo.lastName}</p>
                  <p>{contactInfo.email}</p>
                  <p>{contactInfo.phone}</p>
                </div>
                <div>
                  <span className="font-bold text-charcoal-900 block uppercase tracking-wider mb-1">Shipping To:</span>
                  <p>{shippingAddress.name}</p>
                  <p>{shippingAddress.street}</p>
                  <p>{shippingAddress.city}, {shippingAddress.state} {shippingAddress.postalCode}</p>
                </div>
              </div>

              <Button
                variant="gold"
                size="lg"
                fullWidth
                onClick={handlePlaceOrder}
                isLoading={isProcessingOrder}
                className="py-4 text-sm tracking-widest"
              >
                <Lock className="w-4 h-4 mr-2" />
                <span>
                  {isProcessingOrder
                    ? 'Processing Payment...'
                    : paymentMethod === 'Cash on Delivery'
                    ? `Place Order • ${formatINR(grandTotal)}`
                    : `Pay ${formatINR(grandTotal)} with Razorpay`}
                </span>
              </Button>
            </div>
          )}
        </div>

        {/* Right Column: Sticky Order Summary */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 bg-ivory-50 p-6 rounded-sm border border-ivory-300 shadow-luxury space-y-6">
            <h3 className="font-serif text-xl font-semibold text-charcoal-900 border-b border-ivory-200 pb-3 flex items-center justify-between">
              <span>Order Summary</span>
              <span className="text-xs font-mono text-charcoal-500 font-normal">({cartItems.length} items)</span>
            </h3>

            {/* Cart Line Items */}
            <div className="space-y-3 max-h-72 overflow-y-auto divide-y divide-ivory-200 pr-1">
              {cartItems.map((item) => (
                <div key={item.id} className="pt-3 first:pt-0 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3">
                    <img
                      src={item.product.images[0]?.url}
                      alt={item.product.name}
                      className="w-12 h-12 rounded-xs object-cover bg-ivory-200 border border-ivory-300 flex-shrink-0"
                    />
                    <div>
                      <p className="font-serif font-semibold text-charcoal-900 line-clamp-1">{item.product.name}</p>
                      <p className="text-[11px] text-charcoal-500">
                        Qty: {item.quantity} {item.selectedSize ? `• Size: ${item.selectedSize}` : ''}
                      </p>
                    </div>
                  </div>
                  <span className="font-serif font-bold text-charcoal-900">
                    {formatINR(item.product.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Applied Coupon Badge */}
            {coupon && (
              <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xs text-xs text-emerald-800 flex justify-between items-center font-medium">
                <span className="flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-emerald-600" />
                  Coupon Applied: <strong>{coupon.code}</strong>
                </span>
                <span>-{formatINR(discount)}</span>
              </div>
            )}

            {/* Total Invoice Breakdown */}
            <div className="space-y-2 text-xs text-charcoal-600 border-t border-ivory-200 pt-4">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-medium text-charcoal-900">{formatINR(subtotal)}</span>
              </div>

              {discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Promotional Discount</span>
                  <span>-{formatINR(discount)}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Shipping ({deliveryMethod.name})</span>
                <span className="font-medium text-charcoal-900">
                  {shippingFee === 0 ? 'FREE' : formatINR(shippingFee)}
                </span>
              </div>

              {codFee > 0 && (
                <div className="flex justify-between text-amber-800">
                  <span>COD Handling Fee</span>
                  <span>{formatINR(codFee)}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Estimated Tax (5%)</span>
                <span>{formatINR(tax)}</span>
              </div>

              <div className="flex justify-between items-baseline pt-3 border-t border-ivory-300">
                <span className="font-serif text-base font-bold text-charcoal-900">Grand Total</span>
                <div className="text-right">
                  <span className="font-serif text-2xl font-bold text-champagne-700 block">
                    {formatINR(grandTotal)}
                  </span>
                  <span className="text-[11px] text-charcoal-400 font-mono">
                    ({formatCurrency(grandTotal, 'USD')})
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
