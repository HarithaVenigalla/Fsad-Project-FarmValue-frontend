import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8083/api/v1',
});

api.interceptors.request.use((config) => {
  const savedUser = localStorage.getItem('agri_user');
  if (savedUser) {
    const { token } = JSON.parse(savedUser);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export default api;
