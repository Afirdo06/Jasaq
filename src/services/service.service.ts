import { serviceApi, type PaginatedServices } from '../api/service.api';
import type { Service } from '../types/service';

export const serviceService = {
  async getAllServices(): Promise<Service[]> {
    return await serviceApi.fetchAll();
  },

  async getServicesBySeller(sellerId: string | number): Promise<Service[]> {
    return await serviceApi.fetchAll({ seller_id: sellerId });
  },

  async getServicesPage(filters: { category_id?: number | string; search?: string; page?: number }): Promise<PaginatedServices> {
    const params: Record<string, any> = { page: filters.page ?? 1 };
    if (filters.category_id && filters.category_id !== 'all') params.category_id = filters.category_id;
    if (filters.search) params.search = filters.search;
    return await serviceApi.fetchPage(params);
  },

  async getPendingServices(): Promise<Service[]> {
    return await serviceApi.fetchAdminServices('pending');
  },

  async getMyServices(): Promise<Service[]> {
    return await serviceApi.fetchMyServices();
  },

  async getServiceById(id: string | number): Promise<Service | undefined> {
    try { return await serviceApi.fetchById(id); }
    catch { return undefined; }
  },

  async getServiceBySlug(slug: string): Promise<Service | undefined> {
    try {
      return await serviceApi.fetchById(slug);
    } catch { return undefined; }
  },
};
