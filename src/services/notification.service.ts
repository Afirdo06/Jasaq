import { notificationApi, Notification } from '../api/notification.api';

export const notificationService = {
  async listNotifications(): Promise<Notification[]> {
    return await notificationApi.fetchAll();
  },

  async countUnread(): Promise<number> {
    const list = await this.listNotifications();
    return list.filter((n) => !n.is_read).length;
  },

  async markAllRead(): Promise<void> {
    return await notificationApi.markAllRead();
  },

  async markAsRead(notificationId: string): Promise<void> {
    return await notificationApi.markAsRead(notificationId);
  }
};
