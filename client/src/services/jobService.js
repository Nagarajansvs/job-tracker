import api from './api.js';

// params: { search, status, sort, page, limit }
export const getJobs = (params) => api.get('/jobs', { params }).then((r) => r.data);

export const getJobStats = () => api.get('/jobs/stats').then((r) => r.data);

export const getJob = (id) => api.get(`/jobs/${id}`).then((r) => r.data.job);

export const createJob = (data) => api.post('/jobs', data).then((r) => r.data.job);

export const updateJob = (id, data) => api.patch(`/jobs/${id}`, data).then((r) => r.data.job);

export const deleteJob = (id) => api.delete(`/jobs/${id}`).then((r) => r.data);
