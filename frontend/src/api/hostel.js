import axios from './axios.js';

export const hostelAPI = {
  // GET all hostels
  getAll: () => axios.get('/hostels'),
  
  // GET hostel by ID
  getById: (id) => axios.get(`/hostels/${id}`),
  
  // GET hostel details with all related data
  getDetails: (id) => axios.get(`/hostels/${id}/details`),
  
  // GET hostels by center
  getByCenter: (centerId) => axios.get(`/hostels/center/${centerId}`),
  
  // GET hostels by type
  getByType: (type) => axios.get(`/hostels/type/${type}`),
  
  // CREATE new hostel
  create: (data) => axios.post('/hostels', data),
  
  // UPDATE hostel
  update: (id, data) => axios.put(`/hostels/${id}`, data),
  
  // DELETE hostel
  delete: (id) => axios.delete(`/hostels/${id}`),
};