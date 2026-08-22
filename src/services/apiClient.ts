const API_BASE = 'http://localhost:5000/api/v1';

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

  public static async get<T>(endpoint: string, params?: Record<string, any>): Promise<T | null> {
    try {
      let url = `${API_BASE}${endpoint}`;
      if (params) {
        const queryParams = new URLSearchParams();
        Object.entries(params).forEach(([key, val]) => {
          if (val !== undefined && val !== null && val !== '') {
            queryParams.set(key, String(val));
          }
        });
        const qStr = queryParams.toString();
        if (qStr) url += `?${qStr}`;
      }

      const response = await fetch(url, {
        method: 'GET',
        headers: this.getHeaders(),
        credentials: 'omit',
      });

      if (!response.ok) return null;
      const data = await response.json();
      return data.data || data;
    } catch (err) {
      // Graceful fallback to client mode when REST API server is offline
      return null;
    }
  }

  public static async post<T>(endpoint: string, body: any): Promise<T | null> {
    try {
      const response = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(body),
        credentials: 'omit',
      });

      if (!response.ok) return null;
      const data = await response.json();
      return data.data || data;
    } catch (err) {
      return null;
    }
  }
}
