import axios from './axios.js';

// All requests scoped to /api/center/:centerId/
const ca = (centerId, path) => `/center/${centerId}${path}`;

export const centerAdminAPI = {
  // Dashboard
  getDashboard: (centerId) => axios.get(ca(centerId, '/dashboard')),

  // Admission / Students
  getStudents: (centerId, params) => axios.get(ca(centerId, '/students'), { params }),
  admitStudent: (centerId, data) => axios.post(ca(centerId, '/students/admit'), data),

  // Fees
  getFeeStatus: (centerId, params) => axios.get(ca(centerId, '/fees'), { params }),
  collectFee: (centerId, data) => axios.post(ca(centerId, '/fees/collect'), data),
  getFeeHistory: (centerId, params) => axios.get(ca(centerId, '/fees/history'), { params }),

  // Hostel
  getRooms: (centerId) => axios.get(ca(centerId, '/hostel/rooms')),
  addRoom: (centerId, data) => axios.post(ca(centerId, '/hostel/rooms'), data),
  allocateBed: (centerId, data) => axios.post(ca(centerId, '/hostel/allocate'), data),
  deallocateBed: (centerId, data) => axios.post(ca(centerId, '/hostel/deallocate'), data),
  collectHostelFee: (centerId, data) => axios.post(ca(centerId, '/hostel/fees'), data),
  getHostelFeeStatus: (centerId) => axios.get(ca(centerId, '/hostel/fee-status')),
  collectHostelFeeNew: (centerId, data) => axios.post(ca(centerId, '/hostel/fees/collect'), data),
  getHostelFeeHistory: (centerId, params) => axios.get(ca(centerId, '/hostel/fees/history'), { params }),

  // Mess — Registration
  getMessRegistrations: (centerId, params) => axios.get(ca(centerId, '/mess/registrations'), { params }),
  registerMess: (centerId, data) => axios.post(ca(centerId, '/mess/register'), data),
  cancelMessRegistration: (centerId, id) => axios.patch(ca(centerId, `/mess/registrations/${id}/cancel`)),

  // Mess — Meal Tracking
  getMessStudents: (centerId) => axios.get(ca(centerId, '/mess/students')),
  getMessLogs: (centerId, params) => axios.get(ca(centerId, '/mess/logs'), { params }),
  markMeal: (centerId, data) => axios.post(ca(centerId, '/mess/mark'), data),
  getMessSummary: (centerId, params) => axios.get(ca(centerId, '/mess/summary'), { params }),

  // Mess — Fees
  getMessFeeStatus: (centerId) => axios.get(ca(centerId, '/mess/fee-status')),
  collectMessFee: (centerId, data) => axios.post(ca(centerId, '/mess/fees/collect'), data),
  getMessFeeHistory: (centerId, params) => axios.get(ca(centerId, '/mess/fees/history'), { params }),

  // Mess — Dashboard
  getMessDashboard: (centerId) => axios.get(ca(centerId, '/mess/dashboard')),

  // Library
  getBooks: (centerId, params) => axios.get(ca(centerId, '/library/books'), { params }),
  addBook: (centerId, data) => axios.post(ca(centerId, '/library/books'), data),
  issueBook: (centerId, data) => axios.post(ca(centerId, '/library/issue'), data),
  returnBook: (centerId, id) => axios.patch(ca(centerId, `/library/return/${id}`)),
  getIssuedBooks: (centerId, params) => axios.get(ca(centerId, '/library/issued'), { params }),
  payFine: (centerId, id) => axios.patch(ca(centerId, `/library/fine/${id}/pay`)),

  // Accounts
  getAccountsDashboard: (centerId) => axios.get(ca(centerId, '/accounts/dashboard')),
  getExpenses: (centerId, params) => axios.get(ca(centerId, '/accounts/expenses'), { params }),
  addExpense: (centerId, data) => axios.post(ca(centerId, '/accounts/expenses'), data),
  deleteExpense: (centerId, id) => axios.delete(ca(centerId, `/accounts/expenses/${id}`)),
  getFeeCollectionReport: (centerId, params) => axios.get(ca(centerId, '/accounts/fee-collection'), { params }),
  getAccessLogs: (params) => axios.get('/access/logs', { params }),
};

