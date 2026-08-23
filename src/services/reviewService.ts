import { ApiClient, ApiResponse } from './apiClient';

export interface ReviewItem {
  id: string;
  customerName: string;
  customerAvatar?: string;
  rating: number;
  title: string;
  comment: string;
  isVerifiedPurchase: boolean;
  createdAt: string;
}

export interface AdminReviewItem extends ReviewItem {
  product: { id: string; name: string; slug: string; images?: Array<{ url: string }> };
  user: { id: string; firstName: string; lastName: string; email: string; avatar?: string };
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
}

export interface ReviewBreakdown {
  5: number;
  4: number;
  3: number;
  2: number;
  1: number;
}

export const reviewService = {
  /**
   * Submit customer review on product
   */
  async submitReview(productId: string, data: { rating: number; title: string; comment: string }): Promise<ApiResponse<any>> {
    return ApiClient.request<any>(`/products/${productId}/reviews`, {
      method: 'POST',
      body: data,
    });
  },

  /**
   * Public: Get approved reviews with breakdown & sorting
   */
  async getPublicProductReviews(productId: string, params?: { page?: number; limit?: number; sort?: string; filterVerified?: boolean }): Promise<ApiResponse<ReviewItem[]>> {
    return ApiClient.request<ReviewItem[]>(`/products/${productId}/reviews`, {
      method: 'GET',
      params,
    });
  },

  /**
   * Admin: Get all reviews for moderation
   */
  async getAdminReviews(params?: { search?: string; status?: string; page?: number; limit?: number }): Promise<ApiResponse<AdminReviewItem[]>> {
    return ApiClient.request<AdminReviewItem[]>('/admin/reviews', {
      method: 'GET',
      params,
    });
  },

  /**
   * Admin: Moderate review (Approve / Reject)
   */
  async moderateReview(id: string, status: 'APPROVED' | 'REJECTED'): Promise<ApiResponse<AdminReviewItem>> {
    return ApiClient.request<AdminReviewItem>(`/admin/reviews/${id}/status`, {
      method: 'PATCH',
      body: { status },
    });
  },

  /**
   * Admin: Delete review
   */
  async deleteReview(id: string): Promise<ApiResponse<any>> {
    return ApiClient.request<any>(`/admin/reviews/${id}`, {
      method: 'DELETE',
    });
  },
};
