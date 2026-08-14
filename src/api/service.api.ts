import { client } from './client';
import type { Service } from '../types/service';

function unwrap<T>(response: any): T {
  if (response?.data?.status === 'success') return response.data.data as T;
  if (response?.data?.data !== undefined) return response.data.data as T;
  return response?.data as T;
}

export interface CreateServicePayload {
  title: string;
  category_id: number;
  short_description?: string;
  description: string;
  price: number;
  delivery_days: number;
  revision_limit: number;
  thumbnail?: File | null;
}

export type UpdateServicePayload = Partial<CreateServicePayload>;

export interface PaginatedServices {
  items: Service[];
  currentPage: number;
  lastPage: number;
  total: number;
}

export const serviceApi = {
  /** Public: approved services only (first page only — use fetchPage for pagination) */
  async fetchAll(params?: Record<string, any>): Promise<Service[]> {
    const res = await client.get('/services', { params });
    const data = unwrap<any>(res);
    return Array.isArray(data) ? data : (data?.data ?? []);
  },

  /** Public: approved services, paginated. */
  async fetchPage(params?: Record<string, any>): Promise<PaginatedServices> {
    const res = await client.get('/services', { params });
    const data = unwrap<any>(res);
    return {
      items: data?.data ?? [],
      currentPage: data?.current_page ?? 1,
      lastPage: data?.last_page ?? 1,
      total: data?.total ?? (data?.data?.length ?? 0),
    };
  },

  /** Admin: delete/hide a service */
  async remove(id: number | string): Promise<any> {
    const res = await client.delete(`/admin/services/${id}`);
    return (res as any)?.data;
  },

  /** Seller: delete own service */
  async removeMine(id: number | string): Promise<any> {
    const res = await client.delete(`/services/${id}`);
    return (res as any)?.data;
  },


  async fetchById(id: string | number): Promise<Service> {
    const res = await client.get(`/services/${id}`);
    return unwrap<Service>(res);
  },

  /** Seller: create new service (multipart) */
  async create(payload: CreateServicePayload): Promise<Service> {
    const form = new FormData();
    form.append('title', payload.title);
    form.append('category_id', String(payload.category_id));
    if (payload.short_description) form.append('short_description', payload.short_description);
    form.append('description', payload.description);
    form.append('price', String(payload.price));
    form.append('delivery_days', String(payload.delivery_days));
    form.append('revision_limit', String(payload.revision_limit));
    if (payload.thumbnail) form.append('thumbnail', payload.thumbnail);

    const res = await client.post('/services', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return unwrap<Service>(res);
  },

  /** Seller: update own service (multipart; triggers re-review) */
  async update(id: number | string, payload: UpdateServicePayload): Promise<Service> {
    const form = new FormData();
    if (payload.title !== undefined) form.append('title', payload.title);
    if (payload.category_id !== undefined) form.append('category_id', String(payload.category_id));
    if (payload.short_description !== undefined) form.append('short_description', payload.short_description);
    if (payload.description !== undefined) form.append('description', payload.description);
    if (payload.price !== undefined) form.append('price', String(payload.price));
    if (payload.delivery_days !== undefined) form.append('delivery_days', String(payload.delivery_days));
    if (payload.revision_limit !== undefined) form.append('revision_limit', String(payload.revision_limit));
    if (payload.thumbnail) form.append('thumbnail', payload.thumbnail);

    const res = await client.post(`/services/${id}`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return unwrap<Service>(res);
  },

  /** Seller: get own services */
  async fetchMyServices(): Promise<Service[]> {
    const res = await client.get('/seller/services');
    const data = unwrap<Service[]>(res);
    return Array.isArray(data) ? data : [];
  },

  /** Admin: get all services (any status) */
  async fetchAdminServices(status?: string): Promise<Service[]> {
    const res = await client.get('/admin/services', { params: status ? { status } : {} });
    const data = unwrap<Service[]>(res);
    return Array.isArray(data) ? data : [];
  },

  /** Admin: approve */
  async approve(id: number | string): Promise<Service> {
    const res = await client.post(`/admin/services/${id}/approve`);
    return unwrap<Service>(res);
  },

  /** Admin: reject with reason */
  async reject(id: number | string, rejection_reason: string): Promise<Service> {
    const res = await client.post(`/admin/services/${id}/reject`, { rejection_reason });
    return unwrap<Service>(res);
  },
};
