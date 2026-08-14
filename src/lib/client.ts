import axios, { AxiosInstance } from 'axios';

function getCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
  return match ? decodeURIComponent(match[2]) : null;
}

export const client: AxiosInstance = axios.create({
  baseURL: 'https://api.jasaq.my.id',
  headers: {
    Accept: 'application/json',
  },
  withCredentials: true,
});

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







