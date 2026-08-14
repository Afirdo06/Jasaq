import { apiClient, client } from './client';



export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  status: 'active' | 'inactive';
}

export const categoryApi = {
  // Public (active only) — used by marketplace
  async fetchAll(): Promise<Category[]> {
    const result = await apiClient.get<Category[]>('/categories');
    return Array.isArray(result) ? result : (result as any)?.data ?? [];
  },

  // Admin: include inactive as well
  async fetchAllAdmin(): Promise<Category[]> {
    const result = await apiClient.get<Category[]>('/admin/categories');
    return Array.isArray(result) ? result : (result as any)?.data ?? [];
  },

  // Admin: create category
  async create(data: { name: string; description?: string; icon?: string }): Promise<Category> {
    return await apiClient.post<Category>('/categories', data);
  },

  // Admin: update category
  async update(id: number, data: Partial<Category>): Promise<Category> {
    return await apiClient.put<Category>(`/categories/${id}`, data);
  },

  // Admin: set status (active/inactive)
  async setStatus(id: number, status: Category['status']): Promise<Category> {
    return await apiClient.patch<Category>(`/admin/categories/${id}/status`, { status });
  },

  // Admin: delete category (hard delete)
  async deleteAdmin(id: number): Promise<any> {
    const res = await client.delete(`/admin/categories/${id}`);
    // api.* unwrap not applied; backend returns {status,data/message}
    return (res as any)?.data;
  },
};
