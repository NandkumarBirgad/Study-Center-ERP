import axios from './axios.js';

export const meritListAPI = {
  getAnalytics: () => axios.get('/super/merit/analytics'),
  getStudents: (params) => axios.get('/super/merit', { params }),
  uploadList: (students) => axios.post('/super/merit/upload', { students }),
  updateStudent: (id, data) => axios.put(`/super/merit/${id}`, data),
  deleteStudent: (id) => axios.delete(`/super/merit/${id}`),
  lookupStudent: (rollNumber) => axios.get(`/super/merit/lookup/${rollNumber}`),
};
