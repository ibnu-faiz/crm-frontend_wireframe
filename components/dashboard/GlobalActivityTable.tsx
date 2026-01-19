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
  Calendar,
  CheckCircle2,
  XCircle,
  FileX,
  ArrowRight,
} from "lucide-react";
import {
  DocumentCurrencyDollarIcon,
  PhoneIcon,
  EnvelopeIcon,
  VideoCameraIcon,
  DocumentIcon,
} from "@heroicons/react/24/solid";
import { LeadActivity, ActivityType } from "@/lib/types";
import { useMemo } from "react";
import { cn } from "@/lib/utils";

interface GlobalActivityTableProps {
  activities: LeadActivity[] | undefined;
  loading?: boolean;
}

// --- ICON HELPER (GLASS STYLE) ---
const ActivityIcon = ({ type }: { type: string }) => {
  const iconProps = { className: "w-4 h-4" };

  // Style dasar: Rounded-xl, glass background, border tipis
  const baseClass =
    "p-2.5 rounded-xl border shadow-sm flex items-center justify-center";

  // Define style standar ungu agar konsisten (sama seperti timeline)
  const purpleStyle = "bg-[#F4F0FF] border-[#5A4FB5]/20 text-[#5A4FB5]";

  switch (type) {
    case ActivityType.MEETING:
      return (
        <div className={cn(baseClass, purpleStyle)}>
          <VideoCameraIcon {...iconProps} />
        </div>
      );

    case ActivityType.CALL:
      return (
        <div className={cn(baseClass, purpleStyle)}>
          <PhoneIcon {...iconProps} />
        </div>
      );

    case ActivityType.EMAIL:
      return (
        <div className={cn(baseClass, purpleStyle)}>
          <EnvelopeIcon {...iconProps} />
        </div>
      );

    case ActivityType.INVOICE:
      return (
        <div className={cn(baseClass, purpleStyle)}>
          <DocumentCurrencyDollarIcon {...iconProps} />
        </div>
      );

    case ActivityType.NOTE:
      return (
        <div className={cn(baseClass, purpleStyle)}>
          <DocumentIcon {...iconProps} />
        </div>
      );

    default:
      return (
        <div className={cn(baseClass, purpleStyle)}>
          <Calendar {...iconProps} />
        </div>
      );
  }
};

const getInitials = (name: string) => {
  return name
    ? name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .substring(0, 2)
    : "??";
};

export default function GlobalActivityTable({
  activities,
  loading,
}: GlobalActivityTableProps) {
  const sortedActivities = useMemo(() => {
    if (!activities) return [];
    return [...activities].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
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
      <div className="flex flex-col items-center justify-center h-full w-full p-16">
        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
          <FileX className="w-8 h-8 text-gray-300" />
        </div>
        <p className="text-gray-900 font-bold text-lg">No activities yet</p>
        <p className="text-gray-500 text-sm">
          Your activity history will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full w-full bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="flex-1 overflow-auto custom-scrollbar">
        <Table className="relative w-full min-w-[600px]">
          <TableHeader className="sticky top-0 z-20 bg-white border-b border-gray-100">
            <TableRow className="hover:bg-transparent border-none">
              <TableHead className="w-[80px] text-center font-bold text-gray-900 text-xs uppercase tracking-wider py-4">
                Type
              </TableHead>
              <TableHead className="min-w-[200px] font-bold text-gray-900 text-xs uppercase tracking-wider py-4">
                Details
              </TableHead>
              <TableHead className="min-w-[150px] font-bold text-gray-900 text-xs uppercase tracking-wider py-4">
                Lead / Company
              </TableHead>
              <TableHead className="w-[140px] text-right font-bold text-gray-900 text-xs uppercase tracking-wider pr-6 py-4">
                Date
              </TableHead>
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
                <TableRow
                  key={activity.id}
                  // HOVER STYLE: Ungu Muda (Brand) + Border Ungu Halus
                  className="group transition-all border-b border-gray-50 hover:bg-[#5A4FB5]/5 hover:border-[#5A4FB5]/10"
                >
                  {/* TYPE ICON */}
                  <TableCell className="align-top py-5 text-center">
                    <div className="flex justify-center">
                      <ActivityIcon type={activity.type} />
                    </div>
                  </TableCell>

                  {/* DETAILS */}
                  <TableCell className="align-top py-5">
                    <div className="flex flex-col gap-1 pr-4">
                      <span className="font-bold text-sm text-gray-900 line-clamp-1 group-hover:text-[#5A4FB5] transition-colors">
                        {title}
                      </span>
                      <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed mb-2">
                        {activity.type === ActivityType.NOTE &&
                          (activity.description || activity.content)}
                        {activity.type === ActivityType.MEETING &&
                          (meta.description || "No notes.")}
                        {activity.type === ActivityType.CALL &&
                          `Result: ${meta.callResult || "-"}`}
                        {activity.type === ActivityType.EMAIL &&
                          `Subject: ${meta.subject || "-"}`}
                        {activity.type === ActivityType.INVOICE &&
                          `Total: IDR ${(meta.totalAmount || 0).toLocaleString("id-ID")}`}
                      </p>

                      {/* USER AVATAR (Small & Clean) */}
                      <div className="flex items-center gap-2">
                        <Avatar className="w-6 h-6 border border-[#5A4FB5]/20 shadow-sm">
                          <AvatarImage src={activity.createdBy?.avatar} />
                          <AvatarFallback
                            variant="brandSoft"
                            name={activity.createdBy?.name || "User"}
                            className="text-[9px]"
                          />
                        </Avatar>
                        <span className="text-[10px] font-medium text-gray-400">
                          by{" "}
                          {activity.createdBy?.name?.split(" ")[0] || "System"}
                        </span>
                      </div>
                    </div>
                  </TableCell>

                  {/* LEAD INFO */}
                  <TableCell className="align-top py-5">
                    {lead ? (
                      <Link
                        href={`/leads/${lead.id}`}
                        className="block group/link"
                      >
                        <div className="flex items-center gap-1.5 text-sm font-semibold text-gray-700 group-hover/link:text-[#5A4FB5] transition-colors">
                          {lead.company || lead.title}
                          <ArrowRight className="w-3 h-3 opacity-0 group-hover/link:opacity-100 transition-opacity -ml-1 group-hover/link:ml-0" />
                        </div>
                        <div className="text-xs text-gray-400 mt-0.5">
                          {lead.title || "No Title"}
                        </div>
                      </Link>
                    ) : (
                      <span className="text-xs text-gray-400 italic bg-gray-50 px-2 py-1 rounded">
                        Deleted Lead
                      </span>
                    )}
                  </TableCell>

                  {/* DATE */}
                  <TableCell className="align-top py-5 whitespace-nowrap text-right pr-6">
                    <div className="flex flex-col items-end gap-0.5">
                      <span className="text-xs font-bold text-gray-700">
                        {dateObj.toLocaleDateString("en-UK", {
                          day: "numeric",
                          month: "short",
                          year: "2-digit",
                        })}
                      </span>
                      <span className="text-[10px] text-gray-400 font-medium">
                        {dateObj.toLocaleTimeString("en-US", {
                          hour: "numeric",
                          minute: "numeric",
                        })}
                      </span>
                    </div>
                  </TableCell>

                  {/* STATUS ICON (PAID / MISSED) */}
                  <TableCell className="align-top py-5 text-center">
                    {activity.type === ActivityType.INVOICE &&
                      meta.status === "paid" && (
                        <div
                          title="Paid"
                          className="bg-emerald-50 p-1.5 rounded-full inline-flex"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        </div>
                      )}
                    {activity.type === ActivityType.CALL &&
                      meta.callStatus === "missed" && (
                        <div
                          title="Missed Call"
                          className="bg-red-50 p-1.5 rounded-full inline-flex"
                        >
                          <XCircle className="w-4 h-4 text-red-500" />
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
