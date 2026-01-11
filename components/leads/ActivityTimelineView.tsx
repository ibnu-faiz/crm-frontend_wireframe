"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Phone,
  Video,
  Mail,
  StickyNote,
  CheckSquare,
  Activity,
  ReceiptText,
  MapPin,
  Clock,
  Users,
} from "lucide-react";
import { LeadActivity, ActivityType, TeamMember } from "@/lib/types";

interface ActivityTimelineViewProps {
  activities: LeadActivity[] | undefined;
  error: any;
  teamMembers?: TeamMember[];
}

const activityIconMap: Record<string, any> = {
  [ActivityType.CALL]: Phone,
  [ActivityType.MEETING]: Video,
  [ActivityType.EMAIL]: Mail,
  [ActivityType.NOTE]: StickyNote,
  [ActivityType.TASK]: CheckSquare,
  [ActivityType.INVOICE]: ReceiptText,
  [ActivityType.STATUS_CHANGE]: Activity,
};

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
};

const formatDate = (dateStr: string | Date) => {
  return new Date(dateStr).toLocaleString("en-UK", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const formatdDueDateInvoice = (dateStr: string | Date) => {
  return new Date(dateStr).toLocaleString("en-UK", {
    dateStyle: "long",
  });
};

const formatMeetingDate = (startStr: string, endStr?: string) => {
  if (!startStr) return "-";
  const start = new Date(startStr);
  const datePart = start.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const timeStart = start.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
  let result = `${datePart} at ${timeStart}`;
  if (endStr) {
    const end = new Date(endStr);
    const timeEnd = end.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
    result += ` - ${timeEnd}`;
  }
  return result;
};

const getInitials = (name: string) => {
  if (!name) return "";
  return name
    .trim()
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();
};

export default function ActivityTimelineView({
  activities,
  error,
  teamMembers = [],
}: ActivityTimelineViewProps) {
  if (error) {
    return <div className="text-red-500 p-4">Failed to load activity</div>;
  }

  if (!activities || activities.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center border-2 border-dashed border-gray-200 rounded-lg bg-gray-50/50">
        <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
          <Activity className="w-6 h-6 text-gray-400" />
        </div>
        <p className="text-gray-900 font-medium">No activity logged yet</p>
      </div>
    );
  }

  const renderActivityDetails = (activity: LeadActivity) => {
    const meta = activity.meta || {};

    switch (activity.type) {
      case ActivityType.MEETING:
        let rawAttendees =
          (activity as any).attendees ||
          (activity as any).assignedUsers ||
          meta.attendees ||
          [];

        // 2. NORMALISASI & LOOKUP (PENCARIAN NAMA)
        const attendees = Array.isArray(rawAttendees)
          ? rawAttendees.map((item: any) => {
              // KASUS A: Backend kirim String ID ("2e72...")
              if (typeof item === "string") {
                // Cari detail user di teamMembers
                const foundUser = teamMembers.find((t) => t.id === item);
                if (foundUser) {
                  return foundUser; // Ketemu! Pakai data lengkapnya
                }
                // Tidak ketemu (mungkin user sudah dihapus)
                return { id: item, name: "Unknown", avatar: null };
              }

              // KASUS B: Backend kirim Object ({id, name, avatar})
              // Tetap kita cek kalau namanya null/kosong
              return {
                id: item.id,
                name: item.name || "Unknown",
                avatar: item.avatar || null,
              };
            })
          : [];

        return (
          <div className="mt-3 bg-gray-50 p-3 rounded-md text-sm space-y-3 border border-gray-100">
            {/* Waktu */}
            <div className="flex items-center gap-2 text-gray-700">
              <Clock className="w-4 h-4 text-blue-500" />
              <span className="font-medium">
                {formatMeetingDate(activity.scheduledAt || meta.startTime)}
              </span>
            </div>

            {/* Lokasi */}
            <div className="flex items-center gap-2 text-gray-700">
              <MapPin className="w-4 h-4 text-red-500" />
              <span className="font-medium">
                {activity.location ||
                  meta.location ||
                  (meta.linkMeeting ? "Online" : "Location not set")}
                {meta.linkMeeting && (
                  <a
                    href={meta.linkMeeting}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-500 underline ml-1"
                  >
                    (Link)
                  </a>
                )}
              </span>
            </div>

            {/* TAMPILAN ATTENDEES (FIXED) */}
            {attendees.length > 0 ? (
              <div className="flex items-start gap-3">
                <Users className="w-4 h-4 text-green-500 mt-0.5" />
                <div className="flex -space-x-2 overflow-hidden items-center">
                  {attendees.map((user: any, idx: number) =>
                    idx < 5 ? (
                      <Avatar
                        key={user.id || idx}
                        className="w-6 h-6 border-1 border-white ring-1 ring-gray-100 bg-gray-200"
                      >
                        <AvatarImage src={user.avatar} />
                        <AvatarFallback className="bg-gray-700 text-white flex items-center justify-center text-[9px]">
                          {getInitials(user.name) || (
                            <Users className="w-3 h-3 text-gray-300" />
                          )}
                        </AvatarFallback>
                      </Avatar>
                    ) : null
                  )}

                  {attendees.length > 5 && (
                    <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center border-2 border-white text-[9px] text-gray-600 font-medium z-10">
                      +{attendees.length - 5}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              // 👇 PERBAIKAN DI SINI (Disamakan strukturnya) 👇
              <div className="flex items-center gap-2 text-gray-700">
                {/* Icon disamakan ukurannya (w-4 h-4) dan margin-top (mt-0.5) dengan yang atas */}
                <Users className="w-4 h-4 text-green-500" />

                {/* Teks sejajar dengan avatar */}
                <span className="font-medium">
                  All Team
                </span>
              </div>
            )}
            {/* Deskripsi */}
            {(activity.description || meta.description) && (
              <p className="text-gray-600 mt-1 border-t border-gray-200 pt-2 font-medium">
                {activity.description || meta.description}
              </p>
            )}
          </div>
        );

      case ActivityType.CALL:
        return (
          <div className="mt-3 bg-gray-50 p-3 rounded-md text-sm space-y-2 border border-gray-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-gray-700">
                <Users className="w-4 h-4 text-green-500 mt-0.5" />
                <span className="text-gray-600 font-medium">
                  Contact: <b>{meta.contactName || "-"}</b>
                </span>
              </div>
              <Badge
                variant="outline"
                className={`capitalize ${
                  meta.callStatus === "completed"
                    ? "bg-green-50 text-green-700"
                    : "bg-red-50 text-red-700"
                }`}
              >
                {meta.callStatus || "No Status"}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-gray-700">
                <Clock className="w-4 h-4 text-blue-500" />
                <span className="text-gray-600 font-medium">
                  Duration: <b>{meta.duration || "-"}</b>
                </span>
              </div>
              <Badge
                variant="outline"
                className={`capitalize ${
                  meta.callResult === "interested"
                    ? "bg-green-50 text-green-700"
                    : "bg-red-50 text-red-700"
                }`}
              >
                {meta.callResult || "No Result yet"}
              </Badge>
            </div>
            {meta.callNotes && (
              <p className="text-gray-600 mt-1 border-t border-gray-200 pt-2 font-medium">
                Call notes: {meta.callNotes}
              </p>
            )}
          </div>
        );

      case ActivityType.EMAIL:
        const isEmailSent = (meta.status || "").toUpperCase() === "SENT";

        const formatStatus = (status: string | null | undefined) => {
          if (!status) return "Draft";
          return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
        };

        return (
          <div className="mt-3 bg-gray-50 p-3 rounded-md text-sm space-y-2 border border-gray-100">
            <div className="flex justify-between items-center text-gray-500">
              <div>
                From:{" "}
                <span className="text-gray-900 font-medium">
                  {activity.createdBy?.name || "System"}
                </span>
              </div>
              <Badge
                variant={isEmailSent ? "secondary" : "secondary"}
                className="text-[10px] h-5 border-gray-300"
              >
                {formatStatus(meta.status)}
              </Badge>
            </div>

            <div className="text-gray-500 flex items-center gap-1">
              To:{" "}
              <span className="text-gray-900 font-medium">
                {meta.to || "-"}
              </span>
            </div>

            {meta.messageBody && (
              <div className="text-gray-600 mt-1 border-t border-gray-200 pt-2 font-medium line-clamp-3">
                {meta.messageBody}
              </div>
            )}
          </div>
        );

      case ActivityType.INVOICE:
        return (
          <div className="mt-3 bg-white p-3 rounded-md text-sm flex justify-between items-center border border-gray-200 shadow-sm">
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <ReceiptText className="w-4 h-4 text-gray-500" />
                <span className="font-bold text-gray-900">
                  {/* --- PERBAIKAN DISINI --- */}
                  {activity.title || activity.content}
                </span>
              </div>
              <span className="text-gray-500 text-xs mt-1">
                Due: {meta.dueDate ? formatdDueDateInvoice(meta.dueDate) : "-"}
              </span>
            </div>
            <div className="text-right">
              <div className="font-bold text-gray-900 text-base">
                {formatCurrency(meta.totalAmount || 0)}
              </div>
              <Badge
                variant={meta.status === "paid" ? "default" : "outline"}
                className={`mt-1 capitalize text-[10px] ${
                  meta.status === "overdue"
                    ? "text-red-600 border-red-200 bg-red-50"
                    : ""
                }`}
              >
                {meta.status || "No Status"}
              </Badge>
            </div>
          </div>
        );

      case ActivityType.NOTE:
        return (
          <div className="mt-2 text-sm text-gray-800 bg-yellow-50 p-3 rounded-md border border-yellow-100 leading-relaxed whitespace-pre-wrap">
            {/* --- PERBAIKAN DISINI (Ambil description) --- */}
            {activity.description || activity.content}
          </div>
        );

      default:
        // Default untuk status change atau lainnya
        return meta.description ? (
          <p className="text-sm text-gray-600 mt-1">{meta.description}</p>
        ) : null;
    }
  };

  return (
    <div className="space-y-6 pl-2">
      {activities.map((activity, index) => {
        const Icon = activityIconMap[activity.type] || Activity;
        const isLast = index === activities.length - 1;

        // --- TENTUKAN JUDUL (Title atau Fallback) ---
        let displayTitle = activity.title || activity.content || "Activity Log";

        if (activity.type === ActivityType.NOTE) displayTitle = "Note Added";
        if (activity.type === ActivityType.INVOICE)
          displayTitle = "Invoice Created";

        return (
          <div key={activity.id} className="relative flex gap-4">
            {/* Garis Timeline Vertical */}
            {!isLast && (
              <div className="absolute left-[19px] top-10 bottom-[-24px] w-0.5 bg-gray-200"></div>
            )}

            {/* Icon Bulat */}
            <div className="relative z-10 w-10 h-10 bg-white border border-gray-200 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm mt-1">
              <Icon className="w-5 h-5 text-gray-500" />
            </div>

            {/* Content Card */}
            <div className="flex-1 pb-2">
              <div className="bg-white border border-gray-100 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
                {/* Header Row */}
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="font-semibold text-gray-900">
                      {/* --- TAMPILKAN JUDUL YANG SUDAH DITENTUKAN DI ATAS --- */}
                      {displayTitle}
                    </h4>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {formatDate(activity.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500 font-medium">
                      {activity.createdBy?.name || "User"}
                    </span>
                    <Avatar className="w-6 h-6">
                      <AvatarImage
                        src={activity.createdBy?.avatar || undefined}
                      />
                      <AvatarFallback className="bg-gray-900 text-white text-[10px]">
                        {getInitials(activity.createdBy?.name || "")}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                </div>

                {/* Body Content (Render Spesifik) */}
                {renderActivityDetails(activity)}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
