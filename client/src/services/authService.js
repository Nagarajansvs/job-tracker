import api from './api.js';

// Each function calls one backend endpoint and returns the response data.

export const registerUser = (data) => api.post('/auth/register', data).then((r) => r.data);

export const loginUser = (data) => api.post('/auth/login', data).then((r) => r.data);

export const verifyEmail = (token) => api.post(`/auth/verify-email/${token}`).then((r) => r.data);

export const resendVerification = (email) =>
  api.post('/auth/resend-verification', { email }).then((r) => r.data);

export const forgotPassword = (email) =>
  api.post('/auth/forgot-password', { email }).then((r) => r.data);

export const resetPassword = (token, password) =>
  api.post(`/auth/reset-password/${token}`, { password }).then((r) => r.data);

export const getMe = () => api.get('/auth/me').then((r) => r.data);
