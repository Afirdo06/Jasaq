import { apiClient } from './client';

export interface SellerDashboardStats {
  total_services: number;
  active_orders: number;
  finished_orders: number;
  income_pending: number;
  income_available: number;
  income_total: number;
  avg_rating: number;
  total_reviews: number;
}

export interface SellerDashboardCharts {
  orders_per_month: { labels: string[]; values: number[] };
  income_per_month: { labels: string[]; values: number[] };
}

export interface SellerDashboardLatestItem {
  type: string;
  title: string;
  message: string;
  created_at: string;
  status?: string | null;
}

export interface SellerDashboardResponse {
  stats: SellerDashboardStats;
  charts: SellerDashboardCharts;
  latest: SellerDashboardLatestItem[];
}

export const sellerDashboardApi = {
  async fetchDashboard(): Promise<SellerDashboardResponse> {
    // apiClient.get() sudah meng-unwrap bentuk: { status: 'success', data: ... }
    // jadi yang diterima di sini adalah object dashboard (stats/charts/latest).
    const res = await apiClient.get<SellerDashboardResponse>('/seller/dashboard');
    return res;
  },
};



