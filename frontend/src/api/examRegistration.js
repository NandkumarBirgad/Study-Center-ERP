import axios from './axios.js';

export const examRegistrationAPI = {
  register: (data) => axios.post('/exam-registrations', data),
  getAll: (params) => axios.get('/exam-registrations', { params }),
  getMy: () => axios.get('/exam-registrations/my'),
  cancel: (id) => axios.patch(`/exam-registrations/${id}/cancel`),
};

