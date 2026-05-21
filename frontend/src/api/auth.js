import axios from './axios.js';
export const authAPI = {

  adminLogin: (data) => axios.post('/auth/admin/login', data),
  centerAdminLogin: (data) => axios.post('/auth/center/login', data),
  
  studentLogin: (data) => axios.post('/auth/student/login', data),
  
  verify: () => axios.get('/auth/verify'),
  
  logout: () => {
    localStorage.removeItem('token');
    return axios.post('/auth/logout');
  },
  
  changePassword: (data) => axios.post('/auth/admin/change-password', data),
};