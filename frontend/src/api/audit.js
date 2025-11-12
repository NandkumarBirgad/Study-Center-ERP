import axios from './axios.js';

export const auditAPI = {
  getLogs: (params) => axios.get('/audit/logs', { params })
};


