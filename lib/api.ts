// lib/api.ts
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

async function apiCall<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
 
  const token = typeof window !== 'undefined' ? sessionStorage.getItem('token') : null;
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Something went wrong');
  }

  return data;
}


export const authAPI = {

  register: async (userData: {
    name: string;
    email: string;
    phone: string;
    role: string;
    password: string;
  }) => {
    const response = await apiCall<{ token: string; user: any; message: string }>(
      '/auth/register',
      {
        method: 'POST',
        body: JSON.stringify(userData),
      }
    );
    
    if (response.token) {
      sessionStorage.setItem('token', response.token);
      sessionStorage.setItem('user', JSON.stringify(response.user));
    }
    
    return response;
  },

  login: async (email: string, password: string) => {
    const response = await apiCall<{ token: string; user: any; message: string }>(
      '/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }
    );
    
    if (response.token) {
      sessionStorage.setItem('token', response.token);
      sessionStorage.setItem('user', JSON.stringify(response.user));
    }
    
    return response;
  },

  googleLogin: async (token: string) => {
    const response = await apiCall<{ token: string; user: any; message: string }>(
      '/auth/google-login', 
      {
        method: 'POST',
        body: JSON.stringify({ token }),
      }
    );
    
    if (response.token) {
      sessionStorage.setItem('token', response.token);
     
      if (response.user) {
         sessionStorage.setItem('user', JSON.stringify(response.user));
      }
    }
    return response;
  },

  googleRegisterCheck: async (token: string) => {
    const response = await fetch(`${API_BASE_URL}/auth/google-check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Google check failed');
    }
    
    return data;
  },

  getProfile: async () => {
    return apiCall<{ user: any }>('/auth/profile', {
      method: 'GET',
    });
  },

  logout: () => {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
    sessionStorage.clear();
  },

  isAuthenticated: () => {
    if (typeof window === 'undefined') return false;
    return !!sessionStorage.getItem('token');
  },

  getCurrentUser: () => {
    if (typeof window === 'undefined') return null;
    const userStr = sessionStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  forgotPassword: async (email: string) => {
    return apiCall<{ message: string }>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  resetPassword: async (email: string, code: string, newPassword: string) => {
    return apiCall<{ message: string }>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ email, code, newPassword }),
    });
  },
};