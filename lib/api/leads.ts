// lib/api/leads.ts
import { apiClient } from './client';
import { CreateLeadData, LeadStatus, Lead } from '../types';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export interface UpdateLeadData extends Partial<CreateLeadData> {}

export interface LeadsByStatusResponse {
  grouped: Record<LeadStatus, Lead[]>;
  stats: Array<{
    status: LeadStatus;
    count: number;
    totalValue: number;
  }>;
}

// ===================================================================
// API versi AXIOS (Aman, karena ikut apiClient yang sudah kita fix di atas)
// ===================================================================
export const leadsApi = {
  getAll: async (params?: { status?: string; search?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.status) searchParams.append('status', params.status);
    if (params?.search) searchParams.append('search', params.search);

    const response = await apiClient.get<{ leads: Lead[]; total: number }>(
      `/leads${searchParams.toString() ? `?${searchParams.toString()}` : ''}`
    );
    return response.data;
  },

  getById: async (id: string) => {
    const response = await apiClient.get<{ lead: Lead }>(`/leads/${id}`);
    return response.data.lead;
  },

  getByStatus: async () => {
    const response = await apiClient.get<LeadsByStatusResponse>('/leads/by-status');
    return response.data;
  },

  create: async (data: CreateLeadData) => {
    const response = await apiClient.post<{ lead: Lead; message: string }>('/leads', data);
    return response.data;
  },

  update: async (id: string, data: UpdateLeadData) => {
    const response = await apiClient.put<{ lead: Lead; message: string }>(`/leads/${id}`, data);
    return response.data;
  },

  delete: async (id: string) => {
    const response = await apiClient.delete<{ message: string }>(`/leads/${id}`);
    return response.data;
  },
};

// ===================================================================
// API versi FETCH (WAJIB DI UBAH KE SESSION STORAGE)
// ===================================================================

export async function getLeadById(id: string) {
  // 👇 UBAH DISINI
  const token = typeof window !== 'undefined' ? sessionStorage.getItem('token') : null;

  const res = await fetch(`${API_URL}/leads/${id}`, {
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Failed to fetch lead (${res.status})`);
  }

  return await res.json();
}

export async function updateLead(id: string, data: Partial<Lead>): Promise<Lead> {
  // 👇 UBAH DISINI
  const token = typeof window !== 'undefined' ? sessionStorage.getItem('token') : null;

  const response = await fetch(`${API_URL}/leads/${id}`, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${token}`, // Pastikan token terkirim
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to update lead');
  }

  return response.json();
}

export const deleteLead = async (id: string) => {
  const token = sessionStorage.getItem("token");

  const res = await fetch(`${API_URL}/leads/${id}`, {
    method: "DELETE",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  // 🔥 LOGIC BARU: Cek error lebih detail
  if (!res.ok) {
    // 1. Coba ambil pesan JSON dari Backend (misal: { error: "Permission denied..." })
    const errorData = await res.json().catch(() => null);
    
    // 2. Jika ada pesan dari backend, pakai itu. Jika tidak, pakai pesan default.
    const errorMessage = errorData?.error || "Something went wrong";
    
    // 3. Lempar error berisi pesan asli tersebut
    throw new Error(errorMessage);
  }

  return res.json();
};

export async function getLeadsByStatus(isArchived: boolean = false) {
  // 👇 UBAH DISINI
  const token = typeof window !== 'undefined' ? sessionStorage.getItem('token') : null;

  const res = await fetch(`${API_URL}/leads/by-status?archived=${isArchived}`, {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    cache: 'no-store',
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to fetch leads by status');
  }

  return res.json();
}