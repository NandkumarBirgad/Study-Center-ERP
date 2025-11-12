import axios from './axios.js';

export const studentAPI = {
  // GET all students
  getAll: (params) => axios.get('/students', { params }),
  
  // GET student by ID
  getById: (id) => axios.get(`/students/${id}`),
  
  // GET student details
  getDetails: (id) => axios.get(`/students/${id}/details`),
  
  // GET student by RSC number
  getByRSC: (rscNumber) => axios.get(`/students/rsc/${rscNumber}`),
  
  // GET students by center
  getByCenter: (centerId) => axios.get(`/students/center/${centerId}`),
  
  // CREATE new student
  create: (data) => axios.post('/students', data),

  // PUBLIC registration
  register: (data) => axios.post('/students/register', data),
  
  // UPDATE student
  update: (id, data) => axios.put(`/students/${id}`, data),
  
  // DELETE student
  delete: (id) => axios.delete(`/students/${id}`),
  
  // ADD address to student
  addAddress: (id, addressData) => axios.post(`/students/${id}/addresses`, addressData),
  
  // REMOVE address from student
  removeAddress: (id, addressId) => axios.delete(`/students/${id}/addresses/${addressId}`),
};