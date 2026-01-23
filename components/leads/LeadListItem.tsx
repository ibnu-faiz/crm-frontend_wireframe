"use client";
import { Lead, LeadPriority } from "@/lib/types";
import {
  CalendarClock,
  CalendarCheck,
  CalendarX,
  Archive,
  ArchiveRestore,
} from "lucide-react"; // Hanya pakai CalendarClock agar konsisten
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useRouter } from "next/navigation";
import { Button } from "../ui/button";
import { BanknotesIcon } from "@heroicons/react/24/outline";

interface LeadListItemProps {
  lead: Lead;
  onArchive?: (id: string) => void;
  isDragDisabled?: boolean;
}

const priorityColors = {
  [LeadPriority.LOW]: "bg-gray-100 text-gray-700",
  [LeadPriority.MEDIUM]: "bg-yellow-100 text-yellow-700",
  [LeadPriority.HIGH]: "bg-red-100 text-red-700",
};

const getPriorityLabel = (type: string) => {
  if (type === "low") return "Low Priority";
  if (type === "medium") return "Medium Priority";
  if (type === "high") return "High Priority";
  return type;
};

const clientTypeColors: Record<string, string> = {
  new: "bg-blue-100 text-blue-700", // Biru untuk New Client
  existing: "bg-emerald-100 text-emerald-700", // Hijau/Emerald untuk Existing
};

const getClientTypeLabel = (type: string) => {
  if (type === "new") return "New Client";
  if (type === "existing") return "Existing Client";
  return type;
};

// Helper Format Date (Sama persis dengan LeadCard: Month Short, Year 2-digit)
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "2-digit",
  });
};

export default function LeadListItem({
  lead,
  onArchive,
  isDragDisabled,
}: LeadListItemProps) {
  const router = useRouter();

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData("leadId", lead.id);
    e.dataTransfer.setData("leadTitle", lead.title);
    e.dataTransfer.setData("leadStatus", lead.status);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleClick = (e: React.MouseEvent) => {
    if (
      (e.target as HTMLElement).closest("button") ||
      (e.target as HTMLElement).closest("[data-no-navigate]")
    ) {
      return;
    }
    router.push(`/leads/${lead.id}`);
  };

  const handleArchiveClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onArchive) {
      onArchive(lead.id);
    }
  };

  return (
    <div
      draggable={!isDragDisabled}
      onDragStart={handleDragStart}
      onClick={handleClick}
      className={`grid grid-cols-12 gap-3 px-6 py-4 hover:bg-gray-50/80 transition-all cursor-pointer group relative items-center ${
        lead.isArchived ? "opacity-60 grayscale bg-gray-50" : ""
      }`}
    >
      {/* Visual Drag Dots */}
      <div className="absolute left-1.5 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="flex flex-col gap-0.5 p-1">
          <div className="w-1 h-1 rounded-full bg-gray-300"></div>
          <div className="w-1 h-1 rounded-full bg-gray-300"></div>
          <div className="w-1 h-1 rounded-full bg-gray-300"></div>
        </div>
      </div>

      {/* 1. Lead Details (COL-SPAN-4) */}
      <div className="col-span-4 flex flex-col justify-center gap-1">
        <h4 className="font-semibold text-lg text-gray-900 line-clamp-2 group-hover:text-[#5A4FB5] transition-colors">
          {lead.title}
        </h4>
        <p className="text-xs text-gray-900 truncate font-medium">
          {lead.company || "No Company"}
        </p>
      </div>

      {/* 2. Value (COL-SPAN-2) */}
      <div className="col-span-3 flex items-center gap-2">
        <BanknotesIcon className="w-5 h-5 text-gray-900" />
        <span className="text-lg font-medium text-gray-900">
          {lead.currency} {(lead.value || 0).toLocaleString("id-ID")}
        </span>
      </div>

      {/* 3. Priority & Label (COL-SPAN-3) */}
      <div
        className="col-span-2 flex flex-col items-center justify-center gap-1.5"
        data-no-navigate
      >
        {/* BADGE 1: PRIORITY */}
        <span
          className={`w-full flex justify-center items-center px-2 py-1 rounded-full text-xs font-medium capitalize border ${
            priorityColors[lead.priority]
          }`}
        >
          {getPriorityLabel(lead.priority.toLowerCase())}
        </span>

        {/* BADGE 2: CLIENT TYPE */}
        {lead.clientType && (
          <span
            className={`w-full flex justify-center items-center px-2 py-1 rounded-full text-xs font-medium capitalize border ${
              clientTypeColors[lead.clientType.toLowerCase()] ||
              "bg-gray-100 text-gray-700"
            }`}
          >
            {getClientTypeLabel(lead.clientType)}
          </span>
        )}
      </div>

      {/* 4. Dates & Team (COL-SPAN-2) */}
      <div className="col-span-2 flex flex-col justify-center items-center gap-1.5">
        {/* Date Display: Tambahkan 'justify-center' agar icon & teks tanggal pas di tengah */}
        <div className="flex items-center justify-center gap-1.5 text-xs text-gray-500 w-full">
          {lead.status === "WON" ? (
            <>
              <CalendarCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span className="text-emerald-600 font-medium">
                {formatDate(lead.wonAt || "")}
              </span>
            </>
          ) : lead.status === "LOST" ? (
            <>
              <CalendarX className="w-3.5 h-3.5 text-red-600" />
              <span className="text-red-600 font-medium">
                {formatDate(lead.lostAt || "")}
              </span>
            </>
          ) : (
            <>
              <CalendarClock className="text-[#5A4FB5] w-3.5 h-3.5" />
              <span className="text-[#5A4FB5] font-medium">
                {lead.dueDate ? formatDate(lead.dueDate) : "-"}
              </span>
            </>
          )}
        </div>

        {/* Assigned Users: Tambahkan 'justify-center' agar avatar berada di tengah */}
        <div
          className="flex justify-center -space-x-2 overflow-hidden pl-0.5 w-full"
          data-no-navigate
        >
          {lead.assignedUsers && lead.assignedUsers.length > 0 ? (
            lead.assignedUsers.slice(0, 5).map((user) => (
              <Avatar key={user.id} className="w-6 h-6 border border-white">
                <AvatarImage src={user.avatar || undefined} />
                <AvatarFallback
                  variant="brand"
                  className="text-[9px]"
                  name={user.name}
                />
              </Avatar>
            ))
          ) : (
            <div className="w-6 h-6 rounded-full flex items-center justify-center bg-[#5A4FB5]/10 border border-[#5A4FB5]/20 text-[#5A4FB5]">
              <span className="text-[10px] font-bold">?</span>
            </div>
          )}
          {lead.assignedUsers && lead.assignedUsers.length > 5 && (
            <div className="w-6 h-6 rounded-full flex items-center justify-center bg-[#5A4FB5]/10 border border-[#5A4FB5]/20 text-[#5A4FB5] text-[9px] font-bold">
              +{lead.assignedUsers.length - 5}
            </div>
          )}
        </div>
      </div>

      {/* 5. Archive Action (COL-SPAN-1) */}
      <div className="col-span-1 flex items-center justify-center">
        {onArchive && (
          <Button
            onClick={handleArchiveClick}
            variant="ghost"
            size="icon"
            className={`h-7 w-7 rounded-full transition-all hover:scale-110 active:scale-95 ${
              lead.isArchived
                ? "text-blue-600 bg-blue-50 hover:bg-blue-100"
                : "text-gray-400 hover:text-[#5A4FB5] hover:bg-gray-100"
            }`}
          >
            {lead.isArchived ? (
              <ArchiveRestore className="w-4 h-4" />
            ) : (
              <Archive className="w-4 h-4" />
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
