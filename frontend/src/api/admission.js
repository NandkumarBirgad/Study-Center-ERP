import api from './axios';

export const admissionApi = {
  verifyScholarship: async (applicationId) => {
    const response = await api.get(`/admissions/verify-scholarship/${applicationId}`);
    return response.data;
  },

  getFacilities: async (centerId) => {
    const response = await api.get(`/admissions/facilities/${centerId}`);
    return response.data;
  },

  calculateFees: async (data) => {
    const response = await api.post('/admissions/calculate-fees', data);
    return response.data;
  },

  submitAdmission: async (data) => {
    const response = await api.post('/admissions/submit', data);
    return response.data;
  }
};
