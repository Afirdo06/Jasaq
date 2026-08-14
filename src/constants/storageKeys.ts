// Centralized localStorage keys.
// NOTE: Values must remain exactly as previously used in the app.
export const STORAGE_KEYS = {
  user: 'jasaq_user',
  orders: 'jasaq_orders',
  localServices: 'jasaq_local_services',
  notifications: 'jasaq_notifications',
  sellerApplications: 'jasaq_seller_applications',
} as const;

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];

