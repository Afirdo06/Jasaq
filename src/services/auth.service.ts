import { storage } from './storage.service';
import type { User } from '../types';
import { authApi } from '../api/auth.api';

export const authService = {
  getUser(): User | null {
    return storage.getUser<User>();
  },

  async login(email: string, password: string): Promise<User> {
    // Ensure CSRF cookie + session are ready before hitting /user
    await authApi.login(email, password);
    const user = await authApi.getMe();
    this.persistUser(user);
    return user;
  },


  async register(data: any): Promise<User> {
    await authApi.register(data);

    // Some backends don't authenticate immediately after register (or require email verification).
    // We still try to fetch /me, but if it's not yet authenticated we fail gracefully.
    try {
      const user = await authApi.getMe();
      this.persistUser(user);
      return user;
    } catch {
      // Clear any stale user and let the UI decide what to do.
      this.clearUser();
      return null as unknown as User;
    }
  },

  async logout(): Promise<void> {
    try {
      await authApi.logout();
    } finally {
      this.clearUser();
    }
  },

  async updateProfile(data: FormData): Promise<User> {
    const user = await authApi.updateProfile(data);
    this.persistUser(user);
    return user;
  },

  async checkAuth(): Promise<User | null> {
    // Some flows right after register can briefly see /user as unauthenticated
    // even though the session cookie is still being established.
    // Retry once after refreshing CSRF cookie.
    try {
      const user = await authApi.getMe();
      this.persistUser(user);
      return user;
    } catch {
      try {
        // Refresh CSRF cookie + session context, then retry /user.
        // authApi might not expose getCsrfCookie in this project; keep runtime safe.
        await (authApi as any).getCsrfCookie?.();

      } catch {
        // ignore
      }

      try {
        const user = await authApi.getMe();
        this.persistUser(user);
        return user;
      } catch {
        this.clearUser();
        return null;
      }
    }
  },

  persistUser(user: User): void {
    storage.setUser(user);
  },

  clearUser(): void {
    storage.removeUser();
  }
};
