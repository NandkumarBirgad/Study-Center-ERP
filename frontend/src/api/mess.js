import axios from './axios.js';

export const messAPI = {
  // GET all mess facilities
  getAll: () => axios.get('/mess'),
  
  // GET mess by ID
  getById: (id) => axios.get(`/mess/${id}`),
  
  // GET mess details
  getDetails: (id) => axios.get(`/mess/${id}/details`),
  
  // GET mess by center
  getByCenter: (centerId) => axios.get(`/mess/center/${centerId}`),
  
  // GET mess by hostel
  getByHostel: (hostelId) => axios.get(`/mess/hostel/${hostelId}`),
  
  // CREATE new mess
  create: (data) => axios.post('/mess', data),
  
  // UPDATE mess
  update: (id, data) => axios.put(`/mess/${id}`, data),
  
  // DELETE mess
  delete: (id) => axios.delete(`/mess/${id}`),
};