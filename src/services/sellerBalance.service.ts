import { sellerBalanceApi } from '../api/sellerBalance.api';

export const sellerBalanceService = {
  async fetchBalance() {
    return sellerBalanceApi.fetchBalance();
  },

  async fetchTransactions(page = 1) {
    return sellerBalanceApi.fetchTransactions(page);
  },

  async fetchSettlements() {
    return sellerBalanceApi.fetchSettlements();
  },
};
