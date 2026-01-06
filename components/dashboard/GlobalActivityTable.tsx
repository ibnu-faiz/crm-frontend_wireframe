"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";
import {
  Phone,
  Video,
  Mail,
  StickyNote,
  ReceiptText,
  Calendar,
  CheckCircle2,
  XCircle,
  FileX,
} from "lucide-react";
import { LeadActivity, ActivityType } from "@/lib/types";
import { useMemo } from "react";

interface GlobalActivityTableProps {
  activities: LeadActivity[] | undefined;
  loading?: boolean;
}

// --- ICON HELPER ---
const ActivityIcon = ({ type }: { type: string }) => {
  const iconProps = { className: "w-4 h-4" };
  
  switch (type) {
    case ActivityType.MEETING:
      return <div className="p-2 rounded-full bg-blue-100 text-blue-600"><Video {...iconProps} /></div>;
    case ActivityType.CALL:
      return <div className="p-2 rounded-full bg-green-100 text-green-600"><Phone {...iconProps} /></div>;
    case ActivityType.EMAIL:
      return <div className="p-2 rounded-full bg-indigo-100 text-indigo-600"><Mail {...iconProps} /></div>;
    case ActivityType.INVOICE:
      return <div className="p-2 rounded-full bg-slate-100 text-slate-700"><ReceiptText {...iconProps} /></div>;
    case ActivityType.NOTE:
      return <div className="p-2 rounded-full bg-yellow-100 text-yellow-700"><StickyNote {...iconProps} /></div>;
    default:
      return <div className="p-2 rounded-full bg-gray-100 text-gray-600"><Calendar {...iconProps} /></div>;
  }
};

const getInitials = (name: string) => {
  return name ? name.split(" ").map((n) => n[0]).join("").toUpperCase().substring(0, 2) : "??";
};

export default function GlobalActivityTable({
  activities,
  loading,
}: GlobalActivityTableProps) {

  // Logic Sorting (Terbaru -> Terlama)
  const sortedActivities = useMemo(() => {
    if (!activities) return [];
    return [...activities].sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [activities]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full w-full p-12 text-gray-500 animate-pulse space-y-3">
         <div className="w-10 h-10 bg-gray-200 rounded-full" />
         <div className="h-4 w-40 bg-gray-200 rounded" />
      </div>
    );
  }

  if (sortedActivities.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full w-full p-16 bg-gray-50/50">
        <FileX className="w-10 h-10 text-gray-300 mb-3" />
        <p className="text-gray-900 font-medium">No activity history found</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full w-full bg-white">
      
    
      <div className="flex-1 overflow-auto custom-scrollbar">
        <Table className="relative w-full min-w-[600px]">
          
          <TableHeader className="sticky top-0 z-20 bg-gray-50 shadow-sm">
            <TableRow className="hover:bg-gray-50 border-b border-gray-200">
              <TableHead className="w-[60px] text-center font-semibold text-gray-700">Type</TableHead>
              {/* min-w dikurangi jadi 200px agar lebih fleksibel */}
              <TableHead className="min-w-[200px] font-semibold text-gray-700">Details</TableHead> 
              <TableHead className="min-w-[150px] font-semibold text-gray-700">Lead / Company</TableHead>
              <TableHead className="w-[140px] text-right font-semibold text-gray-700 pr-4">Date</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          
          <TableBody>
            {sortedActivities.map((activity) => {
              const meta = activity.meta || {};
              const title = activity.title || activity.content || "(No Title)";
              const lead = (activity as any).lead;
              const dateObj = new Date(activity.createdAt);

              return (
                <TableRow key={activity.id} className="group hover:bg-blue-50/30 transition-colors border-b border-gray-100">
                  
                 
                  <TableCell className="align-top py-4 text-center">
                     <div className="flex justify-center">
                        <ActivityIcon type={activity.type} />
                     </div>
                  </TableCell>

                 
                  <TableCell className="align-top py-4">
                    <div className="flex flex-col gap-1.5 pr-2">
                      <span className="font-semibold text-sm text-gray-900 line-clamp-2">
                        {title}
                      </span>
                      <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
                        {activity.type === ActivityType.NOTE && (activity.description || activity.content)}
                        {activity.type === ActivityType.MEETING && (meta.description || "No notes.")}
                        {activity.type === ActivityType.CALL && `Result: ${meta.callResult || "-"}`}
                        {activity.type === ActivityType.EMAIL && `Subject: ${meta.subject || "-"}`}
                        {activity.type === ActivityType.INVOICE && `Total: IDR ${(meta.totalAmount || 0).toLocaleString("id-ID")}`}
                      </p>
                      
                    
                      <div className="flex items-center gap-1.5 mt-1">
                         <Avatar className="w-4 h-4">
                            <AvatarImage src={activity.createdBy?.avatar} />
                            <AvatarFallback className="text-[8px] bg-gray-200">{getInitials(activity.createdBy?.name || "")}</AvatarFallback>
                         </Avatar>
                         <span className="text-[10px] text-gray-400">
                            by {activity.createdBy?.name?.split(" ")[0] || "System"}
                         </span>
                      </div>
                    </div>
                  </TableCell>

                 
                  <TableCell className="align-top py-4">
                    {lead ? (
                      <Link href={`/leads/${lead.id}`} className="block group/link">
                        <div className="text-sm font-medium text-blue-600 group-hover/link:underline truncate max-w-[140px]">
                          {lead.company || lead.title}
                        </div>
                        <div className="text-xs text-gray-400 truncate max-w-[140px] mt-0.5">
                          {lead.contacts || "No Contact"}
                        </div>
                      </Link>
                    ) : (
                      <span className="text-xs text-gray-400 italic">Deleted Lead</span>
                    )}
                  </TableCell>

                 
                  <TableCell className="align-top py-4 whitespace-nowrap text-right pr-4">
                      <div className="flex flex-col items-end gap-0.5">
                          <span className="text-xs font-semibold text-gray-700">
                             {dateObj.toLocaleDateString("id-ID", { day: 'numeric', month: 'short' })}
                          </span>
                          <span className="text-[10px] text-gray-400">
                             {dateObj.toLocaleTimeString("id-ID", { hour: '2-digit', minute: '2-digit' })}
                          </span>
                      </div>
                  </TableCell>

                 
                  <TableCell className="align-top py-4 text-center">
                      {activity.type === ActivityType.INVOICE && meta.status === 'paid' && (
                         <div title="Paid">
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 mx-auto" />
                         </div>
                      )}
                      {activity.type === ActivityType.CALL && meta.callStatus === 'missed' && (
                         <div title="Missed Call">
                            <XCircle className="w-4 h-4 text-red-400 mx-auto" />
                         </div>
                      )}
                  </TableCell>

                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}