import { PaymentMethod } from '../types';

export interface PaymentInitResult {
  transactionId: string;
  provider: PaymentMethod;
  amount: number;
  currency: string;
}

export interface PaymentProcessResult {
  success: boolean;
  transactionId: string;
  paymentMethod: PaymentMethod;
  message?: string;
}

/**
 * Payment Service Abstraction Layer
 * 
 * Keeps payment gateway integration decoupled from UI components.
 * Supports Razorpay, Stripe, and Cash on Delivery (COD).
 * Later, replacing mock behavior with real Razorpay/Stripe SDK webhooks requires zero UI rewrites!
 */
export const paymentService = {
  /**
   * Initialize a payment transaction with provider
   */
  async createPayment(method: PaymentMethod, amount: number): Promise<PaymentInitResult> {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return {
      transactionId: `tx-${method.toLowerCase().replace(/\s+/g, '')}-${Date.now()}`,
      provider: method,
      amount,
      currency: 'USD',
    };
  },

  /**
   * Process & confirm payment outcome (Mock implementation)
   */
  async confirmPayment(
    transactionId: string,
    method: PaymentMethod,
    simulateFailure: boolean = false
  ): Promise<PaymentProcessResult> {
    await new Promise((resolve) => setTimeout(resolve, 800));

    if (simulateFailure) {
      return {
        success: false,
        transactionId,
        paymentMethod: method,
        message: 'Payment verification failed with your banking provider. Please try again or use another payment method.',
      };
    }

    return {
      success: true,
      transactionId,
      paymentMethod: method,
      message: method === 'Cash on Delivery'
        ? 'Order accepted via Cash on Delivery.'
        : 'Payment processed and verified successfully.',
    };
  },
};
