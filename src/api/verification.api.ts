import axios from 'axios';
import { client } from './client';
import { SANCTUM_BASE_URL } from './config';

async function refreshCsrf(): Promise<void> {
  await axios.get(`${SANCTUM_BASE_URL}/sanctum/csrf-cookie`, {
    withCredentials: true,
    headers: { Accept: 'application/json' },
  });
}

export interface SellerVerificationPayload {
  full_name: string;
  identity_number: string;
  phone: string;
  address: string;
  bank_name: string;
  bank_account_number: string;
  bank_passbook: File;
  portfolio_link?: string;
  identity_document: File;
  selfie_with_id: File;
}

export interface SellerVerification {
  id: number;
  user_id: number;
  full_name: string;
  identity_number: string;
  phone: string;
  address: string;
  bank_name: string;
  bank_account_number: string;
  bank_passbook: string | null;
  portfolio_link: string | null;
  identity_document: string;
  selfie_with_id: string;
  status: 'pending' | 'approved' | 'rejected';
  rejection_reason: string | null;
  seller_verified_at: string | null;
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

export const verificationApi = {
  /** Buyer: submit seller verification application (multipart) */
  async apply(payload: SellerVerificationPayload): Promise<SellerVerification> {
    // Refresh CSRF cookie before multipart POST (required by Laravel Sanctum SPA auth)
    await refreshCsrf();

    const form = new FormData();
    form.append('full_name', payload.full_name);
    form.append('identity_number', payload.identity_number);
    form.append('phone', payload.phone);
    form.append('address', payload.address);
    form.append('bank_name', payload.bank_name);
    form.append('bank_account_number', payload.bank_account_number);
    form.append('bank_passbook', payload.bank_passbook);
    if (payload.portfolio_link) form.append('portfolio_link', payload.portfolio_link);
    form.append('identity_document', payload.identity_document);
    form.append('selfie_with_id', payload.selfie_with_id);

    const res = await client.post('/seller-verification/apply', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return unwrap<SellerVerification>(res);
  },

  /** Buyer: check own verification status */
  async myStatus(): Promise<SellerVerification | null> {
    try {
      const res = await client.get('/seller-verification/status');
      return unwrap<SellerVerification | null>(res);
    } catch (err: any) {
      // 404 = no application yet (normal), 401 = not authenticated
      if (err?.response?.status === 404 || err?.response?.status === 401) {
        return null;
      }
      throw err;
    }
  },

  /** Admin: get all verifications */
  async fetchAll(status?: string): Promise<SellerVerification[]> {
    const res = await client.get('/admin/seller-verifications', {
      params: status ? { status } : {},
    });
    const data = unwrap<SellerVerification[]>(res);
    return Array.isArray(data) ? data : [];
  },

  /** Admin: get single verification */
  async fetchById(id: number): Promise<SellerVerification> {
    const res = await client.get(`/admin/seller-verifications/${id}`);
    return unwrap<SellerVerification>(res);
  },

  /** Admin: approve */
  async approve(id: number): Promise<SellerVerification> {
    const res = await client.post(`/admin/seller-verifications/${id}/approve`);
    return unwrap<SellerVerification>(res);
  },

  /** Admin: reject with reason */
  async reject(id: number, rejection_reason: string): Promise<SellerVerification> {
    const res = await client.post(`/admin/seller-verifications/${id}/reject`, { rejection_reason });
    return unwrap<SellerVerification>(res);
  },
};
