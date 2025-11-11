import axios from './axios.js';

export const transactionAPI = {
  // GET all transactions
  getAll: (params) => axios.get('/transactions', { params }),
  
  // GET transaction by ID
  getById: (id) => axios.get(`/transactions/${id}`),
  
  // GET transaction details
  getDetails: (id) => axios.get(`/transactions/${id}/details`),
  
  // GET transactions by center
  getByCenter: (centerId, params) => axios.get(`/transactions/center/${centerId}`, { params }),
  
  // GET transaction summary by center
  getSummary: (centerId, params) => axios.get(`/transactions/center/${centerId}/summary`, { params }),
  
  // GET category breakdown by center
  getBreakdown: (centerId, params) => axios.get(`/transactions/center/${centerId}/breakdown`, { params }),
  
  // CREATE new transaction
  create: (data) => axios.post('/transactions', data),
  
  // UPDATE transaction
  update: (id, data) => axios.put(`/transactions/${id}`, data),
  
  // DELETE transaction
  delete: (id) => axios.delete(`/transactions/${id}`),
};