import { paymentApi } from '../api/payment.api';

export const paymentService = {
  async createTransaction(orderId: number) {
    return paymentApi.createTransaction(orderId);
  },

  async createPayment(payload: Parameters<typeof paymentApi.createPayment>[0]) {
    return paymentApi.createPayment(payload);
  },

  async fetchPayment(orderId: number) {
    return paymentApi.fetchPayment(orderId);
  },

  async releaseEscrow(orderId: number) {
    return paymentApi.releaseEscrow(orderId);
  },

  async syncStatus(orderId: number) {
    return paymentApi.syncStatus(orderId);
  },
};
