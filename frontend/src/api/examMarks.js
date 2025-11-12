import axios from './axios.js';

export const examMarksAPI = {
  upload: (data) => axios.post('/exam-marks/upload', data),
  getByExam: (examId, params) => axios.get(`/exam-marks/exam/${examId}`, { params }),
  getByStudent: (studentId) => axios.get(`/exam-marks/student/${studentId}`),
  calculateRanks: (examId, params) => axios.post(`/exam-marks/calculate-ranks/${examId}`, params)
};


