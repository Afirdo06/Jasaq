import { sellerDashboardApi, type SellerDashboardResponse } from '../api/sellerDashboard.api';

export const sellerDashboardService = {
  async fetchDashboard(): Promise<SellerDashboardResponse> {
    return sellerDashboardApi.fetchDashboard();
  },
};

