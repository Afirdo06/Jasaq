import { apiClient } from './client';

export interface SellerBalance {
  id: number;
  user_id: number;
  total_balance: number;
  pending_balance: number;
  available_balance: number;
  withheld_balance: number;
  created_at: string;
  updated_at: string;
}

export interface SellerTransaction {
  id: number;
  user_id: number;
  order_id: number | null;
  payment_id: number | null;
  type: string;
  amount: number;
  balance_before: number;
  balance_after: number;
  note: string | null;
  created_at: string;
  updated_at: string;
  order?: any;
  payment?: any;
}

export interface SellerSettlement {
  id: number;
  order_id: number;
  seller_id: number;
  bank_account_id: number;
  amount: number;
  platform_fee: number;
  net_amount: number;
  status: 'pending' | 'processing' | 'transferred' | 'failed';
  transfer_reference: string | null;
  transferred_at: string | null;
  order?: any;
  bank_account?: any;
}

export const sellerBalanceApi = {
  async fetchBalance(): Promise<SellerBalance> {
    return apiClient.get<SellerBalance>('/seller/balance');
  },

  async fetchTransactions(page = 1): Promise<{ data: SellerTransaction[] }> {
    return apiClient.get<{ data: SellerTransaction[] }>(`/seller/transactions?page=${page}`);
  },

  async fetchSettlements(): Promise<SellerSettlement[]> {
    return apiClient.get<SellerSettlement[]>('/seller/settlements');
  },
};
