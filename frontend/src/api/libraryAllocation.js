import api from './axios';

export const libraryAllocationApi = {
  createAllocation: async (data) => {
    const response = await api.post('/library/allocations', data);
    return response.data;
  },
  getAllocationsByPrn: async (prnNumber) => {
    const response = await api.get(`/library/allocations/prn/${prnNumber}`);
    return response.data;
  }
};
