import axios from './axios.js';

export const centerAPI = {
  // GET all centers
  getAll: () => axios.get('/centers'),
  getPublic: () => axios.get('/public/centers'),
  
  // GET center by ID
  getById: (id) => axios.get(`/centers/${id}`),
  
  // GET center statistics
  getStats: (id) => axios.get(`/centers/${id}/stats`),
  
  // GET center details with all related data
  getDetails: (id) => axios.get(`/centers/${id}/details`),
  
  // CREATE new center
  create: (data) => axios.post('/centers', data),
  
  // UPDATE center
  update: (id, data) => axios.put(`/centers/${id}`, data),
  
  // DELETE center
  delete: (id) => axios.delete(`/centers/${id}`),
};