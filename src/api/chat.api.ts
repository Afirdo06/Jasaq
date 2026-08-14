import { apiClient, client } from './client';

export const chatApi = {
  async fetchRooms(): Promise<any[]> {
    return await apiClient.get<any[]>('/chats');
  },


  async fetchMessages(roomId: string): Promise<any[]> {
    const chat = await apiClient.get<any>(`/chats/${roomId}`);
    return chat.messages;
  },

  async sendMessage(roomId: string, message: any): Promise<any> {
    return await apiClient.post<any>('/messages', {
      chat_id: roomId,
      message: message?.text || message?.message,
      type: message?.type || 'text',
      offer_data: message?.offerData
    });
  },

  async createRoom(sellerId: string): Promise<any> {
    return await apiClient.post<any>('/chats', { seller_id: sellerId });
  },

  /** Atomically claim a Custom Offer message as accepted/rejected (pending -> status). */
  async updateOfferStatus(messageId: string, status: 'accepted' | 'rejected'): Promise<any> {
    return await apiClient.patch<any>(`/messages/${messageId}/offer-status`, { status });
  },

  async uploadFile(file: File): Promise<any> {
    const formData = new FormData();
    formData.append('file', file);
    const res = await client.post<any>('/messages/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    if (res.data?.status === 'success') return res.data.data;
    return res.data;
  }
};
