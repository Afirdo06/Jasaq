export interface Notification {
  id: string;
  userId: string;
  title: string;
  body: string;
  type: 'order_new' | 'payment_success' | 'review_new' | 'status_change';
  isRead: boolean;
  data?: any;
  createdAt: string;
}

