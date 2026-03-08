import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE
});

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      localStorage.clear();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  adminLogin: (data) => api.post('/auth/admin/login', data),
  adminRegister: (data) => api.post('/auth/admin/register', data),
  verifyToken: (token) => api.post(`/auth/candidate/verify?token=${token}`),
};

// Admin APIs
export const adminAPI = {
  getAssessments: () => api.get('/admin/assessments'),
  createAssessment: (data) => api.post('/admin/assessments', data),
  updateAssessment: (id, data) => api.put(`/admin/assessments/${id}`, data),
  deleteAssessment: (id) => api.delete(`/admin/assessments/${id}`),
  getAssessment: (id) => api.get(`/admin/assessments/${id}`),

  addCodingQuestion: (assessmentId, data) => api.post(`/admin/assessments/${assessmentId}/coding-questions`, data),
  addQuizQuestion: (id, data) => api.post(`/admin/assessments/${id}/quiz-questions`, data),
  generateFromPdf: (file, count = 5) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('count', count);
    return api.post('/admin/generate-from-pdf', formData);
  },

  getCandidates: () => api.get('/admin/candidates'),
  addCandidate: (data) => api.post('/admin/candidates', data),
  inviteCandidates: (assessmentId, candidateIds) => api.post(`/admin/assessments/${assessmentId}/invite`, candidateIds),

  getResults: (assessmentId) => api.get(`/admin/assessments/${assessmentId}/results`),
  getProctoringLogs: (sessionId) => api.get(`/admin/sessions/${sessionId}/proctoring-logs`),
  updateResultVerdict: (sessionId, verdict) => api.post(`/admin/results/${sessionId}/verdict`, { verdict }),
};

// Exam APIs
export const examAPI = {
  startExam: (token) => api.get(`/candidate/exam/start/${token}`),
  submitCode: (data) => api.post('/candidate/exam/submit/coding', data),
  submitQuizAnswer: (data) => api.post('/candidate/exam/submit/quiz', data),
  finalSubmit: (sessionId) => api.post(`/candidate/exam/submit/final/${sessionId}`),
  logViolation: (data) => api.post('/candidate/exam/proctoring/log', data),
};

export default api;
