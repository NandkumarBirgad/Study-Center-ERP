import axios from './axios.js';

export const examAPI = {
  getAll: (params) => axios.get('/exams', { params }),
  getById: (id) => axios.get(`/exams/${id}`),
  create: (data) => axios.post('/exams', data),
  update: (id, data) => axios.put(`/exams/${id}`, data),
  delete: (id) => axios.delete(`/exams/${id}`),
  activate: (id) => axios.patch(`/exams/${id}/activate`)
};


