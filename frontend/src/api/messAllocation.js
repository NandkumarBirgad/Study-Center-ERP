import api from './axios';

export const messAllocationApi = {
  createAllocation: async (data) => {
    const response = await api.post('/mess/allocations', data);
    return response.data;
  },
  getAllocationsByPrn: async (prnNumber) => {
    const response = await api.get(`/mess/allocations/prn/${prnNumber}`);
    return response.data;
  }
};
