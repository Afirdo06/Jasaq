import { STORAGE_KEYS } from '../constants/storageKeys';

type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonValue[] | { [key: string]: JsonValue };

function safeParseJson<T>(value: string | null): T | null {
  if (!value) return null;
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

export const storage = {
  // Base operations
  get<T>(key: string, fallback: T): T {
    const raw = localStorage.getItem(key);
    const parsed = safeParseJson<T>(raw);
    return parsed ?? fallback;
  },

  set<T>(key: string, value: T): void {
    localStorage.setItem(key, JSON.stringify(value));
  },

  remove(key: string): void {
    localStorage.removeItem(key);
  },

  // Array helpers (schema-preserving: we keep storing JSON arrays under the same keys)
  updateArray<T>(key: string, updater: (items: T[]) => T[]): void {
    const items = storage.get<T[]>(key, []);
    const next = updater(items);
    storage.set(key, next);
  },

  appendToArray<T>(key: string, item: T): void {
    storage.updateArray<T>(key, items => [...items, item]);
  },

  prependToArray<T>(key: string, item: T): void {
    storage.updateArray<T>(key, items => [item, ...items]);
  },

  // Compatibility wrappers for existing schemas
  getUser<T = any>(): T | null {
    const raw = localStorage.getItem(STORAGE_KEYS.user);
    return safeParseJson<T>(raw);
  },

  setUser<T>(user: T): void {
    storage.set(STORAGE_KEYS.user, user);
  },

  removeUser(): void {
    storage.remove(STORAGE_KEYS.user);
  },

  getOrders<T = any[]>(): T {
    return storage.getJson<T>(STORAGE_KEYS.orders, [] as unknown as T);
  },

  setOrders<T = any[]>(orders: T): void {
    storage.setJson<T>(STORAGE_KEYS.orders, orders);
  },

  getLocalServices<T = any[]>(): T {
    return storage.getJson<T>(STORAGE_KEYS.localServices, [] as unknown as T);
  },

  setLocalServices<T = any[]>(services: T): void {
    storage.setJson<T>(STORAGE_KEYS.localServices, services);
  },

  getNotifications<T = any[]>(): T {
    return storage.getJson<T>(STORAGE_KEYS.notifications, [] as unknown as T);
  },

  setNotifications<T = any[]>(notifications: T): void {
    storage.setJson<T>(STORAGE_KEYS.notifications, notifications);
  },

  getSellerApplications<T = any[]>(): T {
    return storage.getJson<T>(STORAGE_KEYS.sellerApplications, [] as unknown as T);
  },

  setSellerApplications<T = any[]>(apps: T): void {
    storage.setJson<T>(STORAGE_KEYS.sellerApplications, apps);
  },

  // Internal legacy-compatible JSON helpers (keep behavior identical)
  getJson<T>(key: string, fallback: T): T {
    const raw = localStorage.getItem(key);
    const parsed = safeParseJson<T>(raw);
    return parsed ?? fallback;
  },

  setJson<T>(key: string, value: T): void {
    localStorage.setItem(key, JSON.stringify(value));
  },
};


