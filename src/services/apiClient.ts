const API_BASE = 'http://localhost:5000/api/v1';

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  meta?: any;
  status?: string;
}

export class ApiClient {
  private static getHeaders(): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };
    const token = localStorage.getItem('aurelia_auth_token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }

  public static async request<T>(
    endpoint: string,
    options: {
      method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
      params?: Record<string, any>;
      body?: any;
    } = {}
  ): Promise<ApiResponse<T>> {
    try {
      let url = `${API_BASE}${endpoint}`;
      if (options.params) {
        const queryParams = new URLSearchParams();
        Object.entries(options.params).forEach(([key, val]) => {
          if (val !== undefined && val !== null && val !== '') {
            queryParams.set(key, String(val));
          }
        });
        const qStr = queryParams.toString();
        if (qStr) url += `?${qStr}`;
      }

      const response = await fetch(url, {
        method: options.method || 'GET',
        headers: this.getHeaders(),
        body: options.body ? JSON.stringify(options.body) : undefined,
        credentials: 'omit',
      });

      const json = await response.json().catch(() => ({}));

      if (!response.ok) {
        return {
          success: false,
          message: json.message || `HTTP ${response.status}: Request failed`,
        };
      }

      return {
        success: true,
        data: json.data !== undefined ? json.data : json,
        meta: json.meta,
        message: json.message,
        status: json.status,
      };
    } catch (err: any) {
      return {
        success: false,
        message: err?.message || 'Network failure or server offline',
      };
    }
  }

  public static async get<T>(endpoint: string, params?: Record<string, any>): Promise<T | null> {
    const res = await this.request<T>(endpoint, { method: 'GET', params });
    return res.success ? (res.data as T) : null;
  }

  public static async post<T>(endpoint: string, body: any): Promise<T | null> {
    const res = await this.request<T>(endpoint, { method: 'POST', body });
    return res.success ? (res.data as T) : null;
  }

  public static async put<T>(endpoint: string, body: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'PUT', body });
  }

  public static async patch<T>(endpoint: string, body: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'PATCH', body });
  }

  public static async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}
