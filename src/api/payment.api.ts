import { apiClient } from './client';

export interface PaymentPayload {
  order_id: number;
  midtrans_order_id?: string;
  payment_type: string;
  transaction_id: string;
  gross_amount: number;
  transaction_status: 'pending' | 'capture' | 'settlement' | 'deny' | 'cancel' | 'expire' | 'refund';
  payment_time?: string;
  payload?: Record<string, any>;
}

export interface Payment {
  id: number;
  order_id: number;
  midtrans_order_id?: string;
  payment_type: string;
  transaction_id: string;
  gross_amount: number;
  transaction_status: string;
  payment_time?: string;
  payload?: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface TransactionResponse {
  status: string;
  data: {
    payment_id: number;
    snap_token: string;
    midtrans_order_id: string;
  };
}

export const paymentApi = {
  async createTransaction(orderId: number): Promise<TransactionResponse> {
    return apiClient.post<TransactionResponse>('/payments/create-transaction', {
      order_id: orderId
    });
  },

  async createPayment(data: PaymentPayload): Promise<Payment> {
    return apiClient.post<Payment>('/payments', data);
  },

  async fetchPayment(orderId: number): Promise<Payment> {
    return apiClient.get<Payment>(`/payments/${orderId}`);
  },

  async releaseEscrow(orderId: number): Promise<any> {
    return apiClient.post<any>(`/payments/${orderId}/release`);
  },

  /** Reconcile order/payment state with Midtrans's real transaction status. */
  async syncStatus(orderId: number): Promise<any> {
    return apiClient.post<any>(`/payments/${orderId}/sync-status`);
  },
};
