import axios from './axios.js';

export const allocationAPI = {
  getAll: (params) => axios.get('/allocations', { params }),
  automated: (data) => axios.post('/allocations/automated', data),
  manual: (data) => axios.post('/allocations/manual', data),
  getByStudent: (studentId) => axios.get(`/allocations/student/${studentId}`)
};


