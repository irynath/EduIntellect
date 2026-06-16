import axios from 'axios'

const API_BASE = 'http://localhost:8080/api'

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
})

export const AuthService = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
}

export const UserService = {
  getProfile: (id) => api.get(`/users/${id}`),
  getProgress: (id) => api.get(`/users/${id}/progress`),
}

export const SubjectService = {
  getAll: () => api.get('/subjects'),
  getUserSubjects: (userId) => api.get(`/subjects/user/${userId}`),
  enroll: (userId, subjectId) => api.post(`/subjects/user/${userId}/enroll/${subjectId}`),
  create: (data) => api.post('/subjects', data),
  getStats: (userId) => api.get(`/subjects/user/${userId}/stats`),
}

export const MaterialService = {
  getAll: (filters) => api.get('/materials', { params: filters }),
  getById: (id) => api.get(`/materials/${id}`),
  create: (data) => {
    
    const payload = { ...data }
    if (payload.subject && typeof payload.subject === 'object') {
      payload.subject = payload.subject.name
    }
    return api.post('/materials', payload)
  },
  markCompleted: (id, userId, testScore, totalQuestions) => {
   
    const url = totalQuestions 
      ? `/materials/${id}/complete?userId=${userId}&testScore=${testScore}&totalQuestions=${totalQuestions}`
      : `/materials/${id}/complete?userId=${userId}&testScore=${testScore}`
    return api.post(url)
  },
  markViewed: (id, userId) => api.post(`/materials/${id}/viewed?userId=${userId}`),
}

export const TestService = {
  getAll: () => api.get('/tests'),
  getById: (id) => api.get(`/tests/${id}`),
  getByMaterial: (materialId) => api.get(`/tests/material/${materialId}`),
  create: (data) => api.post('/tests', data),
  submit: (data) => api.post('/tests/submit', data),
}

export const RecommendationService = {
  getForUser: (userId) => api.get(`/recommendations/user/${userId}`),
}

export default api