import axios from 'axios';
import { API_BASE_URL } from '@env';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000
});

apiClient.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.data?.message) {
      // Normalize backend error shape
      return Promise.reject(new Error(error.response.data.message));
    }
    return Promise.reject(error);
  }
);



