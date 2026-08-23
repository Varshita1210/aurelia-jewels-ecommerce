import { ApiClient, ApiResponse } from './apiClient';

export interface RazorpayOrderData {
  orderId: string;
  orderNumber: string;
  razorpayOrderId: string;
  amount: number; // In Paise minor unit
  displayAmount: number; // In Rupees
  currency: string;
  keyId: string;
}

export const paymentService = {
  /**
   * Create Razorpay payment order on backend in minor currency units (paise)
   */
  async createRazorpayOrder(orderId: string): Promise<ApiResponse<RazorpayOrderData>> {
    return ApiClient.request<RazorpayOrderData>('/payments/create-order', {
      method: 'POST',
      body: JSON.stringify({ orderId }),
    });
  },

  /**
   * Verify Razorpay payment signature on Express backend
   */
  async verifyPayment(params: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  }): Promise<ApiResponse<any>> {
    return ApiClient.request<any>('/payments/verify', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  },

  /**
   * Retry payment for eligible unpaid orders
   */
  async retryPayment(orderId: string): Promise<ApiResponse<RazorpayOrderData>> {
    return ApiClient.request<RazorpayOrderData>('/payments/retry', {
      method: 'POST',
      body: JSON.stringify({ orderId }),
    });
  },
};
