import { apiClient } from './client';

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  created_at: string;
}

export const notificationApi = {
  async fetchAll(): Promise<Notification[]> {
    const result = await apiClient.get<Notification[]>('/notifications');
    return Array.isArray(result) ? result : (result as any)?.data ?? [];
  },

  async markAsRead(notificationId: string): Promise<void> {
    await apiClient.patch(`/notifications/${notificationId}/read`);
  },

  async markAllRead(): Promise<void> {
    await apiClient.post('/notifications/read-all');
  }
};
