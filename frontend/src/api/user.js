import axios from './axios.js';

export const userAPI = {
  // GET all users
  getAll: () => axios.get('/users'),
  
  // GET user by ID
  getById: (id) => axios.get(`/users/${id}`),
  
  // GET user details
  getDetails: (id) => axios.get(`/users/${id}/details`),
  
  // GET users by center
  getByCenter: (centerId) => axios.get(`/users/center/${centerId}`),
  
  // CREATE new user
  create: (data) => axios.post('/users', data),
  
  // UPDATE user
  update: (id, data) => axios.put(`/users/${id}`, data),
  
  // DELETE user
  delete: (id) => axios.delete(`/users/${id}`),
};