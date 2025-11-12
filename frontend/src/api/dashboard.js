import axios from './axios.js';

export const dashboardAPI = {
  getStats: () => axios.get('/dashboard/stats'),
  getCentersSummary: () => axios.get('/dashboard/centers-summary'),
  getTransactionsSummary: (params) => axios.get('/dashboard/transactions-summary', { params }),
  getCategoryBreakdown: (params) => axios.get('/dashboard/category-breakdown', { params }),
  health: () => axios.get('/dashboard/health')
};


