import api from './axios';

export const dashboardApi = {
  getStats: async () => {
    const response = await api.get('/dashboard/stats');
    return response.data;
  }
};

export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
  getCentersSummary: () => Promise.resolve({ data: { data: { centers: [] } } }),
  getTransactionsSummary: (params) => Promise.resolve({ data: { data: { net: 0, credit: 0, debit: 0 } } }),
  getCategoryBreakdown: (params) => Promise.resolve({ data: { data: { breakdown: [] } } }),
  health: () => Promise.resolve({ data: { status: 'ok' } })
};
