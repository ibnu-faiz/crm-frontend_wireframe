// hooks/useLeads.ts
import { useState, useEffect } from 'react';
import { leadsApi, UpdateLeadData, getLeadsByStatus } from '@/lib/api/leads';
import { Lead, LeadStatus, CreateLeadData } from '@/lib/types';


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
      
      await fetchLeadsByStatus(); 
      return result.lead;
    } catch (err: any) {
     
      throw err;
    }
  };

  const updateLead = async (id: string, data: UpdateLeadData) => {
    try {
      const result = await leadsApi.update(id, data);
      
      await fetchLeadsByStatus(); 
      return result.lead;
    } catch (err: any) {

      throw err;
    }
  };

  const deleteLead = async (id: string) => {
    try {
      const result = await leadsApi.delete(id);
      
      
      await fetchLeadsByStatus(); 
    } catch (err: any) {
     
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