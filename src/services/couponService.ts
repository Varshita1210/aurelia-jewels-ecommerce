import { ApiClient, ApiResponse } from './apiClient';

export interface CouponItem {
  id: string;
  code: string;
  description?: string;
  discountType: 'PERCENTAGE' | 'FIXED';
  discountValue: number;
  minimumOrderValue?: number;
  maximumDiscount?: number;
  usageLimit?: number;
  perCustomerLimit?: number;
  usedCount: number;
  applicableCategoryIds?: string[];
  applicableCollectionIds?: string[];
  applicableProductIds?: string[];
  startsAt: string;
  expiresAt?: string;
  isActive: boolean;
  createdAt: string;
}

export const couponService = {
  /**
   * Validate coupon code for customer checkout & cart
   */
  async validateCoupon(params: {
    code: string;
    subtotal: number;
    userId?: string;
    items?: Array<{ productId: string; categoryId?: string; collectionId?: string; unitPrice: number; quantity: number }>;
  }): Promise<ApiResponse<{
    valid: boolean;
    code: string;
    description?: string;
    discountType: 'PERCENTAGE' | 'FIXED';
    discountValue: number;
    maximumDiscount?: number;
    calculatedDiscount: number;
    finalTotal: number;
  }>> {
    return ApiClient.request('/coupons/validate', {
      method: 'POST',
      body: params,
    });
  },

  /**
   * Admin: Get all coupons
   */
  async getAdminCoupons(params?: { search?: string; status?: string }): Promise<ApiResponse<CouponItem[]>> {
    return ApiClient.request<CouponItem[]>('/admin/coupons', {
      method: 'GET',
      params,
    });
  },

  /**
   * Admin: Get single coupon
   */
  async getCouponById(id: string): Promise<ApiResponse<CouponItem>> {
    return ApiClient.request<CouponItem>(`/admin/coupons/${id}`, {
      method: 'GET',
    });
  },

  /**
   * Admin: Create coupon
   */
  async createCoupon(data: Partial<CouponItem>): Promise<ApiResponse<CouponItem>> {
    return ApiClient.request<CouponItem>('/admin/coupons', {
      method: 'POST',
      body: data,
    });
  },

  /**
   * Admin: Update coupon
   */
  async updateCoupon(id: string, data: Partial<CouponItem>): Promise<ApiResponse<CouponItem>> {
    return ApiClient.request<CouponItem>(`/admin/coupons/${id}`, {
      method: 'PUT',
      body: data,
    });
  },

  /**
   * Admin: Deactivate coupon
   */
  async deactivateCoupon(id: string): Promise<ApiResponse<CouponItem>> {
    return ApiClient.request<CouponItem>(`/admin/coupons/${id}`, {
      method: 'DELETE',
    });
  },
};
