import axios from 'axios';

const API = axios.create({ baseURL: 'http://localhost:8080' });

API.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.clear();
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Auth
export const login = data => API.post('/api/auth/login', data);
export const register = data => API.post('/api/auth/register', data);

// Courses - Public
export const getCourses = params => API.get('/api/courses/public', { params });
export const getCourse = id => API.get(`/api/courses/public/${id}`);
export const getCategories = () => API.get('/api/courses/public/categories');

// Courses - Student
export const enrollCourse = id => API.post(`/api/courses/enroll/${id}`);
export const getMyCourses = () => API.get('/api/courses/my-courses');

// Courses - Instructor/Admin  ← URLs changed to /instructor/*
export const getInstructorCourses = () => API.get('/api/courses/instructor/my-courses');
export const createCourse = data => API.post('/api/courses/instructor/create', data);
export const updateCourse = (id, data) => API.put(`/api/courses/instructor/${id}`, data);
export const deleteCourse = id => API.delete(`/api/courses/instructor/${id}`);

// Lessons
export const addLesson = (courseId, data) => API.post(`/api/lessons/course/${courseId}`, data);
export const updateLesson = (id, data) => API.put(`/api/lessons/${id}`, data);
export const deleteLesson = id => API.delete(`/api/lessons/${id}`);
export const markLessonComplete = id => API.post(`/api/lessons/${id}/complete`);

// Users
export const getMe = () => API.get('/api/users/me');
export const updateMe = data => API.put('/api/users/me', data);
export const uploadAvatar = formData => API.post('/api/users/me/avatar', formData);

// Admin only
export const getAdminStats = () => API.get('/api/admin/stats');
export const getAllUsers = () => API.get('/api/admin/users');
export const toggleUser = id => API.patch(`/api/admin/users/${id}/toggle`);
export const changeRole = (id, role) => API.patch(`/api/admin/users/${id}/role`, { role });

// Shared uploads — Instructor + Admin
export const uploadThumbnail = formData => API.post('/api/upload/thumbnail', formData);
export const uploadVideo = formData => API.post('/api/upload/video', formData);

export default API;