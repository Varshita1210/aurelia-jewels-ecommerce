import { ApiClient, ApiResponse } from './apiClient';
import { Product, Category, Collection } from '../types';

export interface DashboardData {
  metrics: {
    totalRevenue: number;
    totalOrders: number;
    totalCustomers: number;
    totalProducts: number;
    averageOrderValue: number;
    pendingOrders: number;
    lowStockProducts: number;
  };
  chartData: Array<{ label: string; revenue: number; orders: number }>;
  recentOrders: Array<{
    id: string;
    orderNumber: string;
    customerName: string;
    customerEmail: string;
    createdAt: string;
    total: number;
    paymentStatus: string;
    orderStatus: string;
  }>;
  lowStockItems: Array<{
    id: string;
    name: string;
    sku: string;
    stock: number;
    price: number;
  }>;
  topProducts: Array<{
    id: string;
    name: string;
    sku: string;
    price: number;
    image: string;
    unitsSold: number;
    revenue: number;
  }>;
}

export interface AdminProductListResult {
  products: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  stock: number;
  price: number;
  isPublished: boolean;
  categoryName: string;
  image: string;
  lowStockThreshold: number;
  status: 'In Stock' | 'Low Stock' | 'Out of Stock';
}

export const adminService = {
  /**
   * Fetch Dashboard analytics & statistics
   */
  async getDashboardStats(timeframe: '7d' | '30d' | '3m' | 'year' = '30d'): Promise<ApiResponse<DashboardData>> {
    return ApiClient.request<DashboardData>('/admin/dashboard', {
      method: 'GET',
      params: { timeframe },
    });
  },

  /**
   * Fetch paginated & filtered products for admin catalog
   */
  async getProducts(params?: {
    search?: string;
    category?: string;
    collection?: string;
    status?: 'all' | 'published' | 'draft' | 'archived';
    stockStatus?: 'all' | 'inStock' | 'lowStock' | 'outOfStock';
    isFeatured?: boolean;
    isBestseller?: boolean;
    page?: number;
    limit?: number;
    sort?: string;
  }): Promise<ApiResponse<Product[]>> {
    return ApiClient.request<Product[]>('/admin/products', {
      method: 'GET',
      params,
    });
  },

  /**
   * Fetch single product detail by ID
   */
  async getProductById(id: string): Promise<ApiResponse<Product>> {
    return ApiClient.request<Product>(`/admin/products/${id}`, {
      method: 'GET',
    });
  },

  /**
   * Create new product
   */
  async createProduct(data: any): Promise<ApiResponse<Product>> {
    return ApiClient.request<Product>('/admin/products', {
      method: 'POST',
      body: data,
    });
  },

  /**
   * Update product
   */
  async updateProduct(id: string, data: any): Promise<ApiResponse<Product>> {
    return ApiClient.request<Product>(`/admin/products/${id}`, {
      method: 'PUT',
      body: data,
    });
  },

  /**
   * Quick status toggle (isPublished, isFeatured, isBestseller)
   */
  async toggleProductStatus(id: string, updates: { isPublished?: boolean; isFeatured?: boolean; isBestseller?: boolean }): Promise<ApiResponse<Product>> {
    return ApiClient.request<Product>(`/admin/products/${id}/status`, {
      method: 'PATCH',
      body: updates,
    });
  },

  /**
   * Duplicate product into a new draft copy
   */
  async duplicateProduct(id: string): Promise<ApiResponse<Product>> {
    return ApiClient.request<Product>(`/admin/products/${id}/duplicate`, {
      method: 'POST',
    });
  },

  /**
   * Delete or archive product safely
   */
  async deleteProduct(id: string): Promise<ApiResponse<{ status: string }>> {
    return ApiClient.request<{ status: string }>(`/admin/products/${id}`, {
      method: 'DELETE',
    });
  },

  /**
   * Categories Management
   */
  async getCategories(): Promise<ApiResponse<Category[]>> {
    return ApiClient.request<Category[]>('/admin/categories', { method: 'GET' });
  },

  async createCategory(data: any): Promise<ApiResponse<Category>> {
    return ApiClient.request<Category>('/admin/categories', { method: 'POST', body: data });
  },

  async updateCategory(id: string, data: any): Promise<ApiResponse<Category>> {
    return ApiClient.request<Category>(`/admin/categories/${id}`, { method: 'PUT', body: data });
  },

  async deleteCategory(id: string): Promise<ApiResponse<void>> {
    return ApiClient.request<void>(`/admin/categories/${id}`, { method: 'DELETE' });
  },

  /**
   * Collections Management
   */
  async getCollections(): Promise<ApiResponse<Collection[]>> {
    return ApiClient.request<Collection[]>('/admin/collections', { method: 'GET' });
  },

  async createCollection(data: any): Promise<ApiResponse<Collection>> {
    return ApiClient.request<Collection>('/admin/collections', { method: 'POST', body: data });
  },

  async updateCollection(id: string, data: any): Promise<ApiResponse<Collection>> {
    return ApiClient.request<Collection>(`/admin/collections/${id}`, { method: 'PUT', body: data });
  },

  async deleteCollection(id: string): Promise<ApiResponse<void>> {
    return ApiClient.request<void>(`/admin/collections/${id}`, { method: 'DELETE' });
  },

  /**
   * Inventory Control
   */
  async getInventory(search?: string): Promise<ApiResponse<InventoryItem[]>> {
    return ApiClient.request<InventoryItem[]>('/admin/inventory', {
      method: 'GET',
      params: { search },
    });
  },

  async updateInventoryStock(productId: string, data: { adjustment?: number; newStock?: number; reason?: string }): Promise<ApiResponse<any>> {
    return ApiClient.request<any>(`/admin/inventory/${productId}`, {
      method: 'PATCH',
      body: data,
    });
  },
};
