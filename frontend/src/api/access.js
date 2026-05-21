import api from './axios';

export const accessApi = {
  scanRfid: async (data) => {
    const response = await api.post('/access/scan', data);
    return response.data;
  },

  getRecentLogs: async () => {
    const response = await api.get('/access/logs');
    return response.data;
  }
};
