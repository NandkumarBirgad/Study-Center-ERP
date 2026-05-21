import api from './axios';

export const hostelApi = {
  getRooms: async (centerId = '') => {
    const response = await api.get(`/hostels/rooms${centerId ? `?centerId=${centerId}` : ''}`);
    return response.data;
  },

  createRoom: async (data) => {
    const response = await api.post('/hostels/rooms', data);
    return response.data;
  },

  allocateBed: async (data) => {
    const response = await api.post('/hostels/allocate', data);
    return response.data;
  },

  getPendingAllocations: async () => {
    const response = await api.get('/hostels/pending');
    return response.data;
  }
};

export const hostelAPI = {
  // Mock implementations to prevent older pages from crashing
  getAll: (params) => Promise.resolve({ data: { data: { hostels: [] } } }),
  getById: (id) => Promise.resolve({ data: { data: { hostel: {} } } }),
  getOccupancy: (id) => Promise.resolve({ data: { data: { occupancy: {} } } }),
  create: (data) => Promise.resolve({ data: {} }),
  update: (id, data) => Promise.resolve({ data: {} }),
  delete: (id) => Promise.resolve({ data: {} }),
  uploadImage: (id, file) => Promise.resolve({ data: {} }),
  getDetails: (id) => Promise.resolve({ data: { data: {} } }),
  getByCenter: (centerId) => Promise.resolve({ data: { data: [] } }),
  getByType: (type) => Promise.resolve({ data: { data: [] } })
};