import crypto from 'crypto';
import assert from 'assert';

/**
 * Pure Business Logic Helpers under test
 */

export function calculateCartTotal(items: Array<{ price: number; quantity: number }>, coupon?: { type: 'PERCENTAGE' | 'FIXED'; value: number; maxDiscount?: number }, shippingFee = 0, taxRate = 0.05) {
  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);

  let discount = 0;
  if (coupon) {
    if (coupon.type === 'PERCENTAGE') {
      discount = (subtotal * coupon.value) / 100;
      if (coupon.maxDiscount && discount > coupon.maxDiscount) {
        discount = coupon.maxDiscount;
      }
    } else if (coupon.type === 'FIXED') {
      discount = coupon.value;
    }
  }

  discount = Math.min(discount, subtotal);
  const taxableTotal = Math.max(0, subtotal - discount);
  const tax = Math.round(taxableTotal * taxRate);
  const total = Math.max(0, taxableTotal + shippingFee + tax);

  return { subtotal, discount, shippingFee, tax, total };
}

export function validateCoupon(coupon: any, cartSubtotal: number) {
  if (!coupon || !coupon.isActive) {
    return { valid: false, reason: 'Coupon is inactive or invalid' };
  }
  if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now()) {
    return { valid: false, reason: 'Coupon has expired' };
  }
  if (coupon.minimumOrderValue && cartSubtotal < coupon.minimumOrderValue) {
    return { valid: false, reason: `Minimum order value of ₹${coupon.minimumOrderValue} required` };
  }
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
    return { valid: false, reason: 'Coupon usage limit reached' };
  }
  return { valid: true };
}

export function verifyHmacSignature(orderId: string, paymentId: string, secret: string, signature: string): boolean {
  const expected = crypto.createHmac('sha256', secret).update(`${orderId}|${paymentId}`).digest('hex');
  return expected === signature;
}

/**
 * Test Execution Suite
 */
export function runUnitTests() {
  console.log('\n======================================================');
  console.log('🧪 RUNNING AURELIA JEWELS AUTOMATED BUSINESS TESTS');
  console.log('======================================================\n');

  let passed = 0;
  let total = 0;

  function test(name: string, fn: () => void) {
    total++;
    try {
      fn();
      console.log(`  ✓ [PASS] ${name}`);
      passed++;
    } catch (err: any) {
      console.error(`  ✗ [FAIL] ${name}: ${err.message}`);
    }
  }

  // 1. Financial Calculation Tests
  test('calculateCartTotal: Subtotal and Tax', () => {
    const res = calculateCartTotal([{ price: 1000, quantity: 2 }], undefined, 50, 0.05);
    assert.strictEqual(res.subtotal, 2000);
    assert.strictEqual(res.tax, 100);
    assert.strictEqual(res.total, 2150);
  });

  test('calculateCartTotal: Percentage Coupon with Cap', () => {
    const coupon = { type: 'PERCENTAGE' as const, value: 20, maxDiscount: 200 };
    const res = calculateCartTotal([{ price: 2000, quantity: 1 }], coupon, 0, 0.05);
    assert.strictEqual(res.subtotal, 2000);
    assert.strictEqual(res.discount, 200); // Capped at 200 instead of 400
    assert.strictEqual(res.tax, 90); // 5% of 1800
    assert.strictEqual(res.total, 1890);
  });

  // 2. Coupon Validation Tests
  test('validateCoupon: Active vs Expired', () => {
    const expiredCoupon = { code: 'OLD', isActive: true, expiresAt: new Date(Date.now() - 86400000) };
    const res = validateCoupon(expiredCoupon, 5000);
    assert.strictEqual(res.valid, false);
    assert.strictEqual(res.reason, 'Coupon has expired');
  });

  test('validateCoupon: Minimum Order Threshold', () => {
    const coupon = { code: 'VIP100', isActive: true, minimumOrderValue: 3000 };
    const res = validateCoupon(coupon, 1500);
    assert.strictEqual(res.valid, false);
    assert.strictEqual(res.reason, 'Minimum order value of ₹3000 required');
  });

  // 3. Payment Signature Verification Tests
  test('verifyHmacSignature: Valid HMAC Signature', () => {
    const secret = 'test_secret_key_123';
    const orderId = 'order_987';
    const paymentId = 'pay_456';
    const validSig = crypto.createHmac('sha256', secret).update(`${orderId}|${paymentId}`).digest('hex');

    assert.strictEqual(verifyHmacSignature(orderId, paymentId, secret, validSig), true);
  });

  test('verifyHmacSignature: Rejects Invalid Signature', () => {
    const secret = 'test_secret_key_123';
    assert.strictEqual(verifyHmacSignature('order_987', 'pay_456', secret, 'fake_forged_signature'), false);
  });

  console.log(`\n======================================================`);
  console.log(`SUMMARY: ${passed}/${total} TESTS PASSED CLEANLY`);
  console.log(`======================================================\n`);

  if (passed !== total) {
    process.exit(1);
  }
}

if (process.argv[1]?.includes('unitTests')) {
  runUnitTests();
}
