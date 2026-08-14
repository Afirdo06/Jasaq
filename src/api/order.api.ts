import { apiClient } from './client';

export const orderApi = {
  async fetchOrders(): Promise<any[]> {
    const result = await apiClient.get<any[]>('/orders');
    return Array.isArray(result) ? result : (result as any)?.data ?? [];
  },

  async createOrder(orderData: any): Promise<any> {
    return await apiClient.post<any>('/orders', orderData);
  },

  async updateStatus(orderId: string, status: string): Promise<any> {
    return await apiClient.patch<any>(`/orders/${orderId}/status`, { status });
  },

  async startWork(orderId: string): Promise<any> {
    return await apiClient.post<any>(`/orders/${orderId}/start`);
  },

  async deliver(orderId: string, note: string, fileUrl?: string): Promise<any> {
    return await apiClient.post<any>(`/orders/${orderId}/deliver`, { note, file_url: fileUrl });
  },

  async requestRevision(orderId: string, note: string): Promise<any> {
    return await apiClient.post<any>(`/orders/${orderId}/request-revision`, { note });
  }
};
