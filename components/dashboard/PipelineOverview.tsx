'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, Kanban } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { PipelineOverviewSkeleton } from '@/components/dashboard/DashboardSkeletons';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface PipelineGroup {
  label: string;
  count: number;
  percentage: number;
  // HAPUS COLOR DARI SINI BIAR GA EROR
}

interface PipelineOverviewProps {
  month: number;
  year: number;
  isAllTime: boolean;
}

export default function PipelineOverview({ month, year, isAllTime }: PipelineOverviewProps) {
  const [groups, setGroups] = useState<PipelineGroup[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPipeline = async () => {
      try {
        setLoading(true);
        const token = sessionStorage.getItem('token');
        if (!token) return;

        const queryParams = isAllTime 
            ? `?range=all` 
            : `?month=${month}&year=${year}`;

        const res = await fetch(`${API_URL}/dashboard/pipeline-stats${queryParams}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok) throw new Error('Failed');
        const rawData = await res.json();
        
        const stats: Record<string, number> = {};
        let totalAll = 0;
        
        rawData.forEach((item: any) => {
          const count = item.count !== undefined ? item.count : (item._count?.id || 0);
          stats[item.status] = count;
          totalAll += count;
        });

        const countQualification = (stats['LEAD_IN'] || 0) + (stats['CONTACT_MADE'] || 0) + (stats['NEED_IDENTIFIED'] || 0);
        const countProposal = (stats['PROPOSAL_MADE'] || 0);
        const countNegotiation = (stats['NEGOTIATION'] || 0);
        const countClosing = (stats['CONTRACT_SEND'] || 0);
        const countCompleted = (stats['WON'] || 0) + (stats['LOST'] || 0);

        // HAPUS COLOR DARI DATA SINI
        const result = [
            { label: 'Qualification', count: countQualification },
            { label: 'Proposal', count: countProposal },
            { label: 'Negotiation', count: countNegotiation },
            { label: 'Contract Sent', count: countClosing },
            { label: 'Completed', count: countCompleted },
        ];

        const finalData = result.map(item => ({
            ...item,
            percentage: totalAll > 0 ? (item.count / totalAll) * 100 : 0
        }));

        setGroups(finalData);

      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchPipeline();
  }, [month, year, isAllTime]);

  const isDataEmpty = !loading && groups.every(g => g.count === 0);

  if (loading) {
    return <PipelineOverviewSkeleton />;
  }

  return (
    <Card className="h-full bg-white hover:shadow-md transition-shadow flex flex-col">
      <CardHeader className="pb-4 text-center">
        <CardTitle className="text-lg font-bold text-black">Pipeline Overview</CardTitle>
        <p className="text-sm text-gray-500">
            {isAllTime ? "All time deals distribution" : "Distribution in selected period"}
        </p>
      </CardHeader>
      
      <CardContent className="px-3 pb-3 pt-0 flex-1 flex flex-col space-y-4">
        {isDataEmpty ? (
           <div className="flex-1 flex flex-col items-center justify-center text-gray-400 border-2 border-dashed border-gray-100 rounded-lg bg-gray-50/50 py-6">
             <Kanban className="w-12 h-12 mb-3 opacity-20" />
             <p className="font-medium text-gray-500">Pipeline is empty</p>
             <p className="text-xs text-gray-400 mt-1 max-w-[200px] text-center">No deals found</p>
           </div>
        ) : (
          <div className="space-y-3 flex-1">
            {groups.map((group, index) => (
              <div key={index} className="p-4 border border-gray-200 rounded-xl bg-white backdrop-blur-sm shadow-sm hover:border-[#CAA9FF] transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-black text-sm">{group.label}</span>
                  <span className="text-xs text-gray-600 font-medium bg-[#CAA9FF]/10 backdrop-blur-sm border border-[#CAA9FF]/20 shadow-sm px-2 py-1 rounded-full">
                    {group.count} deals ({Math.round(group.percentage)}%)
                  </span>
                </div>
                
                {/* CONTAINER BAR */}
                <div className="h-4 w-full bg-gray-100 rounded-full overflow-hidden border border-gray-100 shadow-inner relative">
                    {/* BAR PUKUL RATA (SEMUA UNGU GLASS) */}
                    <div 
                        className={cn(
                            "h-full transition-all duration-700 ease-out relative",
                            // Style Seragam: Gradient Ungu + Glow Halus
                            "bg-gradient-to-r from-[#5A4FB5] to-[#887CE3]",
                            "shadow-[0_0_12px_rgba(90,79,181,0.4)]"
                        )} 
                        style={{ width: `${group.percentage}%` }} 
                    >
                         {/* Optional: Efek Kilau/Shine di atas bar */}
                         <div className="absolute top-0 left-0 right-0 h-[40%] bg-gradient-to-b from-white/30 to-transparent" />
                    </div>
                </div>

              </div>
            ))}
          </div>
        )}
        <Button variant="brandInverse" className="w-full mt-auto" asChild>
           <Link href="/leads">View Pipeline Board</Link>
        </Button>
      </CardContent>
    </Card>
  );
}