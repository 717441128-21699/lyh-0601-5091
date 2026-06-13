import api from './api';

export const authApi = {
  login: (data: { phone: string; password: string }) => api.post('/auth/login', data),
  register: (data: any) => api.post('/auth/register', data),
};

export const userApi = {
  getProfile: () => api.get('/user/profile'),
  updateProfile: (data: any) => api.put('/user/profile', data),
  getStats: () => api.get('/user/stats'),
};

export const medicalApi = {
  getHistories: () => api.get('/medical/history'),
  createHistory: (data: any) => api.post('/medical/history', data),
  updateHistory: (id: string, data: any) => api.put(`/medical/history/${id}`, data),
  deleteHistory: (id: string) => api.delete(`/medical/history/${id}`),
  getDiagnoses: () => api.get('/medical/diagnosis'),
  createDiagnosis: (data: any) => api.post('/medical/diagnosis', data),
};

export const planApi = {
  generate: (data: { injuryType: string; severity: string }) => api.post('/plan/generate', data),
  getList: () => api.get('/plan/list'),
  getDetail: (id: string) => api.get(`/plan/${id}`),
  approve: (id: string, data: any) => api.post(`/plan/${id}/approve`, data),
  reject: (id: string, data: any) => api.post(`/plan/${id}/reject`, data),
  activate: (id: string) => api.put(`/plan/${id}/activate`),
  completeTask: (taskId: string, exerciseIndex: number) => 
    api.post(`/plan/task/${taskId}/complete`, { exerciseIndex }),
  getTodayTask: () => api.get('/plan/today/task'),
};

export const checkinApi = {
  submit: (data: any) => api.post('/checkin/submit', data),
  getHistory: (params?: any) => api.get('/checkin/history', { params }),
  getDetail: (id: string) => api.get(`/checkin/${id}`),
  review: (id: string, data: any) => api.post(`/checkin/${id}/review`, data),
};

export const assessmentApi = {
  getList: () => api.get('/assessment/list'),
  submit: (data: any) => api.post('/assessment/submit', data),
  force: (data: any) => api.post('/assessment/force', data),
  checkPeriodic: () => api.post('/assessment/check-periodic'),
};

export const therapistApi = {
  getList: (params?: any) => api.get('/therapist/list', { params }),
  getDetail: (id: string) => api.get(`/therapist/${id}`),
  getSchedules: () => api.get('/therapist/schedule/list'),
  createSchedule: (data: any) => api.post('/therapist/schedule', data),
  batchCreateSchedules: (data: any) => api.post('/therapist/schedule/batch', data),
  deleteSchedule: (id: string) => api.delete(`/therapist/schedule/${id}`),
  getPatients: () => api.get('/therapist/patients/list'),
};

export const appointmentApi = {
  book: (data: any) => api.post('/appointment/book', data),
  getList: () => api.get('/appointment/list'),
  getDetail: (id: string) => api.get(`/appointment/${id}`),
  complete: (id: string, data: any) => api.post(`/appointment/${id}/complete`, data),
  cancel: (id: string) => api.post(`/appointment/${id}/cancel`),
  getAvailableSlots: (params?: any) => api.get('/appointment/slots/available', { params }),
};

export const memberApi = {
  getInfo: () => api.get('/member/info'),
  upgrade: (data: any) => api.post('/member/upgrade', data),
  getPackages: () => api.get('/member/packages'),
};

export const questionApi = {
  getList: () => api.get('/question/list'),
  getDetail: (id: string) => api.get(`/question/${id}`),
  create: (data: any) => api.post('/question/create', data),
  answer: (id: string, data: any) => api.post(`/question/${id}/answer`, data),
  close: (id: string) => api.post(`/question/${id}/close`),
};

export const dashboardApi = {
  getOverview: () => api.get('/dashboard/overview'),
  getTherapistSchedules: (params?: any) => api.get('/dashboard/therapist-schedules', { params }),
  getUserProgress: () => api.get('/dashboard/user-progress-distribution'),
  getMemberStats: () => api.get('/dashboard/member-stats'),
};

export const notificationApi = {
  getList: (params?: any) => api.get('/notification/list', { params }),
  readAll: () => api.post('/notification/read-all'),
  read: (id: string) => api.post(`/notification/${id}/read`),
};
