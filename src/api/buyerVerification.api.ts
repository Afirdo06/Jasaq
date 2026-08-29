import axios from 'axios';
import { client } from './client';
import { SANCTUM_BASE_URL } from './config';

async function refreshCsrf(): Promise<void> {
  await axios.get(`${SANCTUM_BASE_URL}/sanctum/csrf-cookie`, {
    withCredentials: true,
    headers: { Accept: 'application/json' },
  });
}

export interface BuyerVerificationPayload {
  full_name: string;
  identity_number: string;
  phone: string;
  address: string;
  identity_document: File;
  selfie_with_id: File;
}

export interface BuyerVerification {
  id: number;
  user_id: number;
  full_name: string;
  identity_number: string;
  phone: string;
  address: string;
  identity_document: string;
  selfie_with_id: string;
  status: 'pending' | 'approved' | 'rejected';
  rejection_reason: string | null;
  buyer_verified_at: string | null;
  created_at: string;
  user?: {
    id: number;
    name: string;
    email: string;
    avatar: string | null;
    role: string;
  };
}

function unwrap<T>(response: any): T {
  if (response?.data?.status === 'success') return response.data.data as T;
  if (response?.data?.data !== undefined) return response.data.data as T;
  return response?.data as T;
}

export const buyerVerificationApi = {
  /** Buyer: submit identity verification (multipart) */
  async apply(payload: BuyerVerificationPayload): Promise<BuyerVerification> {
    await refreshCsrf();

    const form = new FormData();
    form.append('full_name', payload.full_name);
    form.append('identity_number', payload.identity_number);
    form.append('phone', payload.phone);
    form.append('address', payload.address);
    form.append('identity_document', payload.identity_document);
    form.append('selfie_with_id', payload.selfie_with_id);

    const res = await client.post('/buyer-verification/apply', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return unwrap<BuyerVerification>(res);
  },

  /** Buyer: check own verification status */
  async myStatus(): Promise<BuyerVerification | null> {
    try {
      const res = await client.get('/buyer-verification/status');
      return unwrap<BuyerVerification | null>(res);
    } catch (err: any) {
      if (err?.response?.status === 404 || err?.response?.status === 401) {
        return null;
      }
      throw err;
    }
  },

  /** Admin: get all verifications */
  async fetchAll(status?: string): Promise<BuyerVerification[]> {
    const res = await client.get('/admin/buyer-verifications', {
      params: status ? { status } : {},
    });
    const data = unwrap<BuyerVerification[]>(res);
    return Array.isArray(data) ? data : [];
  },

  /** Admin: get single verification */
  async fetchById(id: number): Promise<BuyerVerification> {
    const res = await client.get(`/admin/buyer-verifications/${id}`);
    return unwrap<BuyerVerification>(res);
  },

  /** Admin: approve */
  async approve(id: number): Promise<BuyerVerification> {
    const res = await client.post(`/admin/buyer-verifications/${id}/approve`);
    return unwrap<BuyerVerification>(res);
  },

  /** Admin: reject with reason */
  async reject(id: number, rejection_reason: string): Promise<BuyerVerification> {
    const res = await client.post(`/admin/buyer-verifications/${id}/reject`, { rejection_reason });
    return unwrap<BuyerVerification>(res);
  },
};
