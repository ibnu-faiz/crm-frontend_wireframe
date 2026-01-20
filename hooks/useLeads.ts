// hooks/useLeads.ts
import { useState, useEffect } from 'react';
import { leadsApi, UpdateLeadData, getLeadsByStatus } from '@/lib/api/leads';
// import { toast } from 'sonner'; // 1. HAPUS/KOMENTAR IMPORT INI (Jika tidak dipakai lagi)
import { Lead, LeadStatus, CreateLeadData } from '@/lib/types';

// ... (Bagian useLeads biasa biarkan saja atau sesuaikan jika perlu)

export function useLeadsByStatus(showArchived: boolean = false) {
  const [grouped, setGrouped] = useState<Record<LeadStatus, Lead[]>>({} as Record<LeadStatus, Lead[]>);
  const [stats, setStats] = useState<Array<{ status: LeadStatus; count: number; totalValue: number }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLeadsByStatus = async () => {
    try {
      setLoading(true);
      const data = await getLeadsByStatus(showArchived);
      
      setGrouped(data.grouped);
      setStats(data.stats);
      setError(null);
    } catch (err: any) {
      setError(err.message);
      // toast.error dibiarkan mati agar tidak spam saat loading awal
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeadsByStatus();
  }, [showArchived]);

  
  const createLead = async (data: CreateLeadData) => {
    try {
      const result = await leadsApi.create(data);
      
      // 2. MATIKAN TOAST INI (Biar FE yang handle pesan Large/Small)
      // toast.success(result.message); 
      
      await fetchLeadsByStatus(); 
      return result.lead;
    } catch (err: any) {
      // 3. MATIKAN ERROR DISINI (Opsional, lempar ke FE biar FE yang tampilkan Error Toast)
      // toast.error(err.response?.data?.error || 'Failed to create lead');
      throw err;
    }
  };

  const updateLead = async (id: string, data: UpdateLeadData) => {
    try {
      const result = await leadsApi.update(id, data);
      
      // 4. MATIKAN TOAST INI (PENTING! Ini penyebab double toast saat Archive/Won)
      // toast.success(result.message);
      
      await fetchLeadsByStatus(); 
      return result.lead;
    } catch (err: any) {
      // toast.error(err.response?.data?.error || 'Failed to update lead');
      throw err;
    }
  };

  const deleteLead = async (id: string) => {
    try {
      const result = await leadsApi.delete(id);
      
      // 5. MATIKAN TOAST INI
      // toast.success(result.message);
      
      await fetchLeadsByStatus(); 
    } catch (err: any) {
      // toast.error(err.response?.data?.error || 'Failed to delete lead');
      throw err;
    }
  };

  return {
    grouped,
    stats,
    loading,
    error,
    refetch: fetchLeadsByStatus,
    createLead,
    updateLead,
    deleteLead,
  };
}