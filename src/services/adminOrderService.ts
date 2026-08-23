import { ApiClient, ApiResponse } from './apiClient';

export interface AdminOrderItem {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  itemCount: number;
  total: number;
  paymentStatus: string;
  paymentProvider: string;
  orderStatus: string;
  deliveryMethodName: string;
  createdAt: string;
  updatedAt: string;
  isGuest: boolean;
}

export const adminOrderService = {
  /**
   * Fetch paginated orders for admin catalog
   */
  async getOrders(params?: {
    search?: string;
    orderStatus?: string;
    paymentStatus?: string;
    deliveryMethod?: string;
    dateFilter?: string;
    dateFrom?: string;
    dateTo?: string;
    page?: number;
    limit?: number;
    sort?: string;
  }): Promise<ApiResponse<AdminOrderItem[]>> {
    return ApiClient.request<AdminOrderItem[]>('/admin/orders', {
      method: 'GET',
      params,
    });
  },

  /**
   * Fetch single order detail
   */
  async getOrderById(id: string): Promise<ApiResponse<any>> {
    return ApiClient.request<any>(`/admin/orders/${id}`, {
      method: 'GET',
    });
  },

  /**
   * Update order status
   */
  async updateOrderStatus(id: string, status: string, note?: string): Promise<ApiResponse<any>> {
    return ApiClient.request<any>(`/admin/orders/${id}/status`, {
      method: 'PATCH',
      body: { status, note },
    });
  },

  /**
   * Add internal admin note
   */
  async addOrderNote(id: string, note: string): Promise<ApiResponse<any>> {
    return ApiClient.request<any>(`/admin/orders/${id}/notes`, {
      method: 'POST',
      body: { note },
    });
  },

  /**
   * Process refund simulation
   */
  async refundOrder(id: string, reason?: string): Promise<ApiResponse<any>> {
    return ApiClient.request<any>(`/admin/orders/${id}/refund`, {
      method: 'POST',
      body: { reason },
    });
  },

  /**
   * Cancel order and restore stock
   */
  async cancelOrder(id: string, reason?: string): Promise<ApiResponse<any>> {
    return ApiClient.request<any>(`/admin/orders/${id}/cancel`, {
      method: 'POST',
      body: { reason },
    });
  },

  /**
   * Download CSV export file
   */
  async downloadOrdersCsv(): Promise<void> {
    try {
      const token = localStorage.getItem('aurelia_auth_token');
      const response = await fetch('http://localhost:5000/api/v1/admin/orders/export', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `aurelia_orders_export_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (e) {
      console.error('Export error:', e);
    }
  },
};
