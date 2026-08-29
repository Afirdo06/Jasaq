import type { User } from '../types';
import { apiClient, client } from './client';
import { SANCTUM_BASE_URL } from './config';

async function getCsrfCookie(): Promise<void> {
  // Alamat diambil dari config agar mengikuti VITE_API_ORIGIN saat build.
  // and include credentials so session/cookie is set for the SPA.
  await client.get(`${SANCTUM_BASE_URL}/sanctum/csrf-cookie`, {
    withCredentials: true,
    headers: { Accept: 'application/json' },
  });
}

export const authApi = {
  async login(email: string, password: string): Promise<User> {
    await getCsrfCookie();

    // MUST be: POST /auth/login with { email, password }
    const res = await apiClient.post<User>('/auth/login', { email, password });
    return res as unknown as User;
  },


  async register(data: { name?: string; email: string; password: string } & Record<string, any>): Promise<User> {
    await getCsrfCookie();

    const res = await apiClient.post<User>('/auth/register', data);
    // Keep it defensive without requiring Bearer tokens.
    const candidate = (res as any)?.user ?? res;
    return candidate as unknown as User;
  },

  async logout(): Promise<void> {
    await getCsrfCookie();
    await apiClient.post('/auth/logout');
  },

  async forgotPassword(email: string): Promise<{ message: string }> {
    await getCsrfCookie();
    return (await apiClient.post('/auth/forgot-password', { email })) as unknown as { message: string };
  },

  async resetPassword(data: { token: string; email: string; password: string; password_confirmation: string }): Promise<{ message: string }> {
    await getCsrfCookie();
    return (await apiClient.post('/auth/reset-password', data)) as unknown as { message: string };
  },

  async getMe(): Promise<User> {
    return (await apiClient.get<User>('/user')) as unknown as User;
  },

  async sendOtp(email: string): Promise<{ message: string }> {
    await getCsrfCookie();
    return (await apiClient.post('/email/otp/send', { email })) as unknown as { message: string };
  },

  async verifyOtp(email: string, code: string): Promise<{ message: string }> {
    await getCsrfCookie();
    return (await apiClient.post('/email/otp/verify', { email, code })) as unknown as { message: string };
  },

  // Dikirim sebagai multipart agar avatar bisa ikut diunggah.
  async updateProfile(data: FormData): Promise<User> {
    await getCsrfCookie();
    const res = await client.post('/profile', data, {
      headers: { Accept: 'application/json' },
    });
    return (res.data?.data ?? res.data) as User;
  },
};




