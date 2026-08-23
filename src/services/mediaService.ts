import { ApiClient, ApiResponse } from './apiClient';

export interface MediaItem {
  id: string;
  publicId: string;
  url: string;
  secureUrl: string;
  resourceType: string;
  format?: string;
  width?: number;
  height?: number;
  bytes?: number;
  originalFilename?: string;
  folder?: string;
  createdAt: string;
  usages?: string[];
  inUse?: boolean;
}

export const mediaService = {
  /**
   * Upload image file to Cloudinary via backend Express API
   */
  async uploadMedia(file: File, folder = 'aurelia/products'): Promise<ApiResponse<MediaItem>> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);

    const token = localStorage.getItem('aurelia_auth_token');

    try {
      const response = await fetch('http://localhost:5000/api/v1/admin/media/upload', {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) {
        return { success: false, message: data.message || 'Image upload failed' };
      }

      return { success: true, data: data.data, message: data.message };
    } catch (err: any) {
      return { success: false, message: err.message || 'Network error during upload' };
    }
  },

  /**
   * Fetch paginated Media Library list
   */
  async getMediaList(params?: { search?: string; format?: string; folder?: string; page?: number; limit?: number }): Promise<ApiResponse<MediaItem[]>> {
    return ApiClient.request<MediaItem[]>('/admin/media', {
      method: 'GET',
      params,
    });
  },

  /**
   * Delete media asset
   */
  async deleteMedia(id: string): Promise<ApiResponse<any>> {
    return ApiClient.request<any>(`/admin/media/${id}`, {
      method: 'DELETE',
    });
  },
};
