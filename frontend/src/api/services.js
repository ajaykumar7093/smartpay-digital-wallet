import api from './axios';

export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
};

export const walletApi = {
  getWallet: () => api.get('/wallet'),
  getBalance: () => api.get('/wallet/balance'),
  topUp: (data) => api.post('/wallet/top-up', data),
};

export const transferApi = {
  verifyReceiver: (query) => api.get(`/transfers/verify-receiver?query=${encodeURIComponent(query)}`),
  transferMoney: (data) => api.post('/transfers', data),
};

export const transactionApi = {
  getTransactions: (page = 0, size = 10) =>
    api.get(`/transactions?page=${page}&size=${size}`),
  filterTransactions: (params) => {
    const query = new URLSearchParams();
    if (params.type && params.type !== 'ALL') query.append('type', params.type);
    if (params.status && params.status !== 'ALL') query.append('status', params.status);
    if (params.startDate) query.append('startDate', params.startDate);
    if (params.endDate) query.append('endDate', params.endDate);
    query.append('page', params.page || 0);
    query.append('size', params.size || 10);
    return api.get(`/transactions/filter?${query.toString()}`);
  },
  getTransactionDetails: (referenceId) => api.get(`/transactions/${referenceId}`),
  getStats: () => api.get('/transactions/stats'),
};

export const userApi = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
  changePassword: (data) => api.post('/users/change-password', data),
};

