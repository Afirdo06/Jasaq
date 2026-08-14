import { apiClient } from './client';

export interface CreateReviewPayload {
  order_id: string;
  service_id?: string;
  buyer_id?: string;
  rating: number;
  comment: string;
}

export const reviewApi = {
  async createReview(payload: CreateReviewPayload): Promise<any> {
    // Backend: POST /reviews (409 if already reviewed)
    return await apiClient.post<any>('/reviews', payload);
  },
};

