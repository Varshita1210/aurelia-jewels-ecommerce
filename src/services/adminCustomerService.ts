import { ApiClient, ApiResponse } from './apiClient';

export interface AdminCustomerItem {
  id: string;
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  avatar?: string;
  isSuspended: boolean;
  status: 'ACTIVE' | 'SUSPENDED';
  joinedAt: string;
  orderCount: number;
  totalSpent: number;
  lastOrderDate?: string;
}

export const adminCustomerService = {
  /**
   * Fetch paginated customers for admin
   */
  async getCustomers(params?: {
    search?: string;
    status?: 'all' | 'active' | 'suspended';
    activity?: 'all' | 'hasOrders' | 'noOrders' | 'highValue';
    page?: number;
    limit?: number;
    sort?: string;
  }): Promise<ApiResponse<AdminCustomerItem[]>> {
    return ApiClient.request<AdminCustomerItem[]>('/admin/customers', {
      method: 'GET',
      params,
    });
  },

  /**
   * Fetch customer profile detail with statistics, order history & addresses
   */
  async getCustomerById(id: string): Promise<ApiResponse<any>> {
    return ApiClient.request<any>(`/admin/customers/${id}`, {
      method: 'GET',
    });
  },

  /**
   * Toggle Customer Account Suspension status
   */
  async toggleCustomerSuspension(id: string, isSuspended: boolean, reason?: string): Promise<ApiResponse<any>> {
    return ApiClient.request<any>(`/admin/customers/${id}/status`, {
      method: 'PATCH',
      body: { isSuspended, reason },
    });
  },

  /**
   * Fetch customer orders
   */
  async getCustomerOrders(id: string): Promise<ApiResponse<any[]>> {
    return ApiClient.request<any[]>(`/admin/customers/${id}/orders`, {
      method: 'GET',
    });
  },

  /**
   * Fetch customer addresses
   */
  async getCustomerAddresses(id: string): Promise<ApiResponse<any[]>> {
    return ApiClient.request<any[]>(`/admin/customers/${id}/addresses`, {
      method: 'GET',
    });
  },
};
