import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import type { AxiosError } from 'axios';

import { API_BASE_URL, SANCTUM_BASE_URL } from './config';


function getCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
  return match ? decodeURIComponent(match[2]) : null;
}

function withAcceptJson(config?: AxiosRequestConfig) {
  return {
    ...config,
    headers: {
      Accept: 'application/json',
      ...(config?.headers ?? {}),
    },
  };
}

export const client: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

// Match legacy behavior: api.* methods return `result.data` directly.
// Keep `client` for raw axios only if needed elsewhere.
function unwrapData<T>(response: any): T {
  // Laravel responses typically: { status: 'success', data: ... }
  if (response?.data?.status === 'success') return response.data.data as T;
  if (response?.data?.data !== undefined) return response.data.data as T;
  return response?.data as T;
}

export const apiClient = {
  async getCsrfCookie(): Promise<void> {
    await axios.get(`${SANCTUM_BASE_URL}/sanctum/csrf-cookie`, {
      withCredentials: true,
      headers: { Accept: 'application/json' },
    });
  },
  async get<T>(url: string, options?: { params?: any }, isRetry = false): Promise<T> {
    try {
      const res = await client.get(url, { params: options?.params });
      return unwrapData<T>(res);
    } catch (err) {
      const e = err as AxiosError<any>;
      if (e.response?.status === 419 && !isRetry) {
        await apiClient.getCsrfCookie();
        return apiClient.get<T>(url, options, true);
      }
      throw e.response?.data ?? e;
    }
  },
  async post<T>(url: string, body?: any, isRetry = false): Promise<T> {
    try {
      const res = await client.post(url, body ?? {});
      return unwrapData<T>(res);
    } catch (err) {
      const e = err as AxiosError<any>;
      const status = e.response?.status;
      if (status === 419 && !isRetry) {
        await apiClient.getCsrfCookie();
        return apiClient.post<T>(url, body, true);
      }
      throw e.response?.data ?? e;
    }
  },
  async put<T>(url: string, body?: any, isRetry = false): Promise<T> {
    try {
      const res = await client.put(url, body ?? {});
      return unwrapData<T>(res);
    } catch (err) {
      const e = err as AxiosError<any>;
      if (e.response?.status === 419 && !isRetry) {
        await apiClient.getCsrfCookie();
        return apiClient.put<T>(url, body, true);
      }
      throw e.response?.data ?? e;
    }
  },
  async patch<T>(url: string, body?: any, isRetry = false): Promise<T> {
    try {
      const res = await client.patch(url, body ?? {});
      return unwrapData<T>(res);
    } catch (err) {
      const e = err as AxiosError<any>;
      if (e.response?.status === 419 && !isRetry) {
        await apiClient.getCsrfCookie();
        return apiClient.patch<T>(url, body, true);
      }
      throw e.response?.data ?? e;
    }
  },
};

// Force CSRF token header for Laravel session-based SPA auth
client.interceptors.request.use((config) => {
  const xsrf = getCookie('XSRF-TOKEN');
  if (xsrf) {
    if (!config.headers) {
      config.headers = {} as any;
    }
    (config.headers as any)['X-XSRF-TOKEN'] = xsrf;
  }
  return config;
});

async function unwrapResponse<T>(response: any): Promise<T> {
  // Laravel APIs in this project seem to return { status: 'success', data: ... }
  if (response?.data?.status === 'success') return response.data.data as T;
  if (response?.data && response.data.data !== undefined) return response.data.data as T;
  return response?.data as T;
}

export const api = {
  async getCsrfCookie(): Promise<void> {
    await axios.get(`${SANCTUM_BASE_URL}/sanctum/csrf-cookie`, {
      withCredentials: true,
      headers: { Accept: 'application/json' },
    });
  },


  async get<T>(url: string, options?: { params?: any }): Promise<T> {
    const res = await client.get(url, withAcceptJson({ params: options?.params }));
    return unwrapResponse<T>(res);
  },

  async post<T>(url: string, body?: any, isRetry = false): Promise<T> {
    try {
      const res = await client.post(url, body ?? {}, withAcceptJson());
      return unwrapResponse<T>(res);
    } catch (err) {
      const e = err as AxiosError<any>;
      const status = e.response?.status;
      if (status === 419 && !isRetry) {
        await api.getCsrfCookie();
        return api.post<T>(url, body, true);
      }
      throw e.response?.data ?? e;
    }
  },

  async put<T>(url: string, body?: any): Promise<T> {
    const res = await client.put(url, body ?? {}, withAcceptJson());
    return unwrapResponse<T>(res);
  },

  async patch<T>(url: string, body?: any): Promise<T> {
    const res = await client.patch(url, body ?? {}, withAcceptJson());
    return unwrapResponse<T>(res);
  },
};

