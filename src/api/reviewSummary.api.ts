import { client } from './client';

function unwrap<T>(response: any): T {
  if (response?.data?.status === 'success') return response.data.data as T;
  if (response?.data?.data !== undefined) return response.data.data as T;
  return response?.data as T;
}

export interface RatingSummaryResponse {
  service_id: string;
  service_title: string;
  average_rating: number;
  total_reviews: number;
  total_orders: number;
  rating_distribution: Record<number, { count: number; percentage: number }>;
}

export const reviewSummaryApi = {
  async fetchRatingSummary(serviceId: string | number): Promise<RatingSummaryResponse> {
    const res = await client.get(`/services/${serviceId}/rating-summary`);
    return unwrap<RatingSummaryResponse>(res);
  },
};

