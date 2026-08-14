import { client } from './client';

export interface AdminStats {
  total_users: number;
  total_services: number;
  total_transactions: number;
  platform_revenue: number;
}

export interface UserData {
  id: number;
  name: string;
  username: string;
  email: string;
  role: string;
  status: 'active' | 'suspended';
  services_count: number;
  created_at: string;
}

export interface TransactionData {
  id: number;
  order_code: string;
  buyer: {
    id: number;
    name: string;
    email: string;
  };
  seller: {
    id: number;
    name: string;
    email: string;
  };
  service: {
    id: number;
    title: string;
    price: number;
  };
  total_price: number;
  status: string;
  payment_status: string;
  created_at: string;
}

function unwrap<T>(response: any): T {
  if (response?.data?.status === 'success') return response.data.data as T;
  if (response?.data?.data !== undefined) return response.data.data as T;
  return response?.data as T;
}

export interface PaginatedResult<T> {
  items: T[];
  currentPage: number;
  lastPage: number;
  total: number;
}

function unwrapPaginated<T>(response: any): PaginatedResult<T> {
  const data = unwrap<any>(response);
  return {
    items: data?.data ?? [],
    currentPage: data?.current_page ?? 1,
    lastPage: data?.last_page ?? 1,
    total: data?.total ?? (data?.data?.length ?? 0),
  };
}

export const adminApi = {
  async fetchStats(): Promise<AdminStats> {
    const res = await client.get('/admin/stats');
    return unwrap<AdminStats>(res);
  },

  async fetchUsers(page: number = 1): Promise<PaginatedResult<UserData>> {
    const res = await client.get('/admin/users', { params: { page } });
    return unwrapPaginated<UserData>(res);
  },

  async updateUserStatus(id: number | string, status: 'active' | 'suspended'): Promise<UserData> {
    const res = await client.patch(`/admin/users/${id}/status`, { status });
    return unwrap<UserData>(res);
  },

  async fetchTransactions(page: number = 1): Promise<PaginatedResult<TransactionData>> {
    const res = await client.get('/admin/transactions', { params: { page } });
    return unwrapPaginated<TransactionData>(res);
  },

  async fetchSettlements(): Promise<any[]> {
    const res = await client.get('/admin/settlements');
    const data = unwrap<any>(res);
    return Array.isArray(data) ? data : (data?.data ?? []);
  },

  async generateSettlements(): Promise<any> {
    const res = await client.post('/admin/settlements/generate');
    return unwrap<any>(res);
  },

  async processSettlement(id: number | string, transferReference: string): Promise<any> {
    const res = await client.post(`/admin/settlements/${id}/process`, { transfer_reference: transferReference });
    return unwrap<any>(res);
  },

  async confirmSettlementTransfer(id: number | string): Promise<any> {
    const res = await client.post(`/admin/settlements/${id}/confirm`);
    return unwrap<any>(res);
  },
};
