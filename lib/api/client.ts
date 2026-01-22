// lib/api/client.ts
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: GANTI KE SESSION STORAGE
apiClient.interceptors.request.use(
  (config) => {
    // 👇 PERBAIKAN DISINI
    // Cek window agar aman dari error SSR (Server Side Rendering)
    if (typeof window !== 'undefined') {
        const token = sessionStorage.getItem('token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor: GANTI KE SESSION STORAGE
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // 👇 PERBAIKAN DISINI: Bersihkan session
      if (typeof window !== 'undefined') {
          sessionStorage.clear(); // Hapus token & user
          window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);