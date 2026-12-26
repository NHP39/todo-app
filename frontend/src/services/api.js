import axios from 'axios';
import { API_URL } from '../utils/constants';

const api = axios.create({
  baseURL: API_URL.replace(/\/+$/, ''),
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function extractErrorMessage(error, fallback = 'Không thể kết nối đến máy chủ. Vui lòng thử lại.') {
  if (axios.isAxiosError(error)) {
    if (error.response?.data?.message) {
      return error.response.data.message;
    }
    if (error.code === 'ECONNABORTED') {
      return 'Yêu cầu hết thời gian chờ. Máy chủ có thể đang khởi động, vui lòng thử lại sau ít giây.';
    }
    if (!error.response) {
      return 'Không thể kết nối tới Backend API. Vui lòng kiểm tra server hoặc biến VITE_API_URL.';
    }
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}

export default api;

