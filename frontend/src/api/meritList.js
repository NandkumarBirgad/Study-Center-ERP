import axios from './axios.js';

export const meritListAPI = {
  generate: (data) => axios.post('/merit-lists/generate', data),
  get: (params) => axios.get('/merit-lists', { params }),
  getAll: (params) => axios.get('/merit-lists/all', { params })
};


