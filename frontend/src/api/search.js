import axios from './axios.js';

export const searchAPI = {
  global: (query) => axios.get('/search', { params: { q: query } })
};


