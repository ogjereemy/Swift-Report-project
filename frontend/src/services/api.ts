import axios from 'axios';
import { Platform } from 'react-native';

const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL ||
  (Platform.OS === 'android' ? 'http://192.168.100.109:5000' : 'http://localhost:5000');

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

export const reportService = {
  getReports: () => api.get('/reports'),
  getReportById: (id: string) => api.get(`/reports/${id}`),
  createReport: (data: any) => api.post('/reports', data),
  updateStatus: (id: string, status: string) => api.patch(`/reports/${id}/status`, { status }),
};

export default api;
