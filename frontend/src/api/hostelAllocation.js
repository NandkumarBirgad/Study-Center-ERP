import api from './axios';

export const hostelAllocationApi = {
  createAllocation: async (data) => {
    const response = await api.post('/hostels/allocations', data);
    return response.data;
  },
  getAllocationsByPrn: async (prnNumber) => {
    const response = await api.get(`/hostels/allocations/prn/${prnNumber}`);
    return response.data;
  },
  getAllAllocations: async () => {
    const response = await api.get('/hostels/allocations');
    return response.data;
  }
};
