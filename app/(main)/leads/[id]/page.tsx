"use client";
import { useState, use, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Check, ChevronDown } from "lucide-react";
import {
  GlobeAltIcon,
  UserIcon,
  UsersIcon,
  TrashIcon,
} from "@heroicons/react/24/solid";
import LeadSummary from "@/components/leads/LeadSummary";
import LeadActivities from "@/components/leads/LeadActivities";
import DeleteLeadDialog from "@/components/leads/DeleteLeadDialog";
import EditSummaryModal from "@/components/leads/EditSummaryModal";
import { deleteLead, updateLead } from "@/lib/api/leads";
import { Lead, LeadStatus } from "@/lib/types";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import useSWR from "swr";
import { fetcher } from "@/lib/fetcher";
import { LeadDetailSkeleton } from "@/components/leads/LeadsSkeletons";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const formatStatus = (status: string) => {
  if (!status) return "N/A";
  return status.replace(/_/g, " ").toLowerCase();
};

const ALL_STATUSES = [
  LeadStatus.LEAD_IN,
  LeadStatus.CONTACT_MADE,
  LeadStatus.NEED_IDENTIFIED,
  LeadStatus.PROPOSAL_MADE,
  LeadStatus.NEGOTIATION,
  LeadStatus.CONTRACT_SEND,
  LeadStatus.WON,
  LeadStatus.LOST,
];

export default function LeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const resolvedParams = use(params);
  const leadId = resolvedParams.id;

  // 1. useSWR provides 'mutate' which is the function to re-fetch data
  const {
    data: leadResponse,
    error,
    isLoading,
    mutate,
  } = useSWR(leadId ? `${API_URL}/leads/${leadId}` : null, fetcher);

  const lead: Lead | undefined = leadResponse?.lead || leadResponse;

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isEditSummaryOpen, setIsEditSummaryOpen] = useState(false);

  useEffect(() => {
        document.title = "Leads | CRM CMLABS";
      }, []);

  const labelColors: Record<string, string> = {
    cold: "text-blue-600 bg-blue-50",
    hot: "text-red-600 bg-red-50",
    pitching: "text-[#5A4FB5] bg-[#5A4FB5]/10",
    deal: "text-green-600 bg-green-50",
  };

  const getStatusColor = (status: string) => {
    const s = status.toUpperCase();

    if (s === "WON") {
      return "text-green-600 bg-green-50 hover:bg-green-100 hover:text-green-700";
    }
    if (s === "LOST") {
      return " text-red-600 bg-red-50 hover:bg-red-100 hover:text-red-700";
    }
    return " text-[#5A4FB5] bg-[#5A4FB5]/10 hover:bg-[#5A4FB5]/20 hover:text-[#483F90] ";
  };

  // 2. FIX: Define fetchLead to call SWR's mutate function
  const fetchLead = async () => {
    await mutate();
  };

  const handleBack = () => {
    router.push("/leads");
  };

  const handleDelete = async () => {
    try {
      await deleteLead(leadId);
      toast.success(
        <span className="text-sm text-gray-600">
          <span className="font-bold text-gray-950">Notification : </span>
          <span className="font-normal">Lead deleted successfully.</span>
        </span>
      );

      router.push("/leads");
    } catch (error: any) {
      
      const errMsg = error?.message || "";
     
      if (
        errMsg.toLowerCase().includes("forbidden") || 
        errMsg.toLowerCase().includes("permission")
      ) {
        toast.error(
          <span className="text-sm text-gray-600">
            <span className="font-bold text-gray-950">Notification : </span>
            <span className="font-normal">
              Access Denied. You don't have permission to delete leads.
            </span>
          </span>
        );
      } else {
        
        toast.error(
          <span className="text-sm text-gray-600">
            <span className="font-bold text-gray-950">Notification : </span>
            <span className="font-normal">Failed to delete lead.</span>
          </span>
        );
      }
    }
  };

  const handleStatusChange = async (newStatus: LeadStatus) => {
    if (!lead) return;
    try {
      await updateLead(lead.id, { status: newStatus });

      // 👇 UPDATE INI (Pakai Format Large & Helper formatStatus)
      const prettyStatus = formatStatus(newStatus); // Pakai helper yang sudah ada di file ini

      toast.success("Status Updated", {
        description: `Lead status has been changed to ${prettyStatus}.`,
      });

      mutate();
    } catch (error) {
      // Error pakai Small (Bold Title) biar simple
      toast.error(
        <span className="text-sm">
          <span className="font-bold text-gray-950">Error : </span>
          <span className="font-normal text-gray-600">
            Failed to update status.
          </span>
        </span>,
      );
    }
  };

  if (isLoading) {
    return <LeadDetailSkeleton />;
  }

  if (error || !lead) {
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <p className="text-gray-500 mb-4">Lead not found</p>
        <Button variant="brand" onClick={handleBack}>
          Back to Leads
        </Button>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Back Button */}
      <div className="flex items-center gap-3 mb-4">
        {/* 1. Tombol Bulat (Hanya Ikon) */}
        <Button
          variant="brandInverse"
          size="icon" // Penting: Biar ukurannya kotak presisi
          onClick={handleBack}
          className="rounded-full" // Biar jadi lingkaran sempurna
        >
          <ChevronLeft className="w-5 h-5" />
        </Button>

        {/* 2. Teks Nama (Di Luar Tombol) */}
        <span className="text-sm font-medium text-gray-900">Back to Leads</span>
      </div>

      {/* --- KOTAK HEADER BARU --- */}
      <Card className="mb-3">
        <CardContent className="p-6">
          {/* Baris Atas: Judul, Perusahaan, dan Tombol Aksi */}
          <div className="flex items-start justify-between mb-4">
            {/* Bagian Kiri: Judul & Perusahaan */}
            <div className="flex items-center gap-3">
              <GlobeAltIcon className="w-15 h-15 text-[#5A4FB5] flex-shrink-0" />
              <div>
                <h1 className="text-2xl font-bold">
                  {lead.title || "No Title"}
                </h1>
                {lead.company && (
                  <p className="text-sm text-gray-900 font-medium ">
                    {lead.company}
                  </p>
                )}
              </div>
            </div>

            {/* Bagian Kanan: Status, Label, dan Tombol Delete */}
            <div className="flex items-center gap-2">
              <div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    {/* UBAH STYLE DI SINI: Menggunakan variant="outline" agar sama dengan tombol Delete */}
                    <Button
                      variant="outline"
                      className={`capitalize font-semibold border shadow-sm py-2 px-3 ${getStatusColor(lead.status)}`}
                    >
                      <span>{formatStatus(lead.status)}</span>
                      <ChevronDown className="w-4 h-4 ml-2 opacity-70" />
                    </Button>
                  </DropdownMenuTrigger>

                  <DropdownMenuContent align="start" className="w-56">
                    {ALL_STATUSES.map((status) => (
                      <DropdownMenuItem
                        key={status}
                        onClick={() => handleStatusChange(status)}
                        className="flex items-center justify-between cursor-pointer py-2"
                      >
                        <span className="capitalize">
                          {formatStatus(status)}
                        </span>
                        {lead.status === status && (
                          <Check className="w-4 h-4 text-[#5A4FB5]" />
                        )}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              {lead.label && (
                <div>
                  <Button
                    variant="outline"
                    className={`capitalize py-2 px-3 text-sm border shadow-sm font-semibold pointer-events-none ${
                      labelColors[lead.label.toLowerCase()] || "text-gray-700"
                    }`}
                  >
                    {lead.label}
                  </Button>
                </div>
              )}

              {/* Tombol Delete */}
              <Button
                variant="outline"
                size="icon"
                onClick={() => setIsDeleteDialogOpen(true)}
                className="text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100"
              >
                <TrashIcon className="w-5 h-5" />
                {/* Adjusted icon size to standard */}
              </Button>
            </div>
          </div>

          {/* Baris Bawah: Admin & Team */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            {/* Admin by (CreatedBy) */}
            <div className="flex items-center gap-2">
              <UserIcon className="w-4 h-4 text-[#5A4FB5]" />
              <div>
                <p className="text-xs text-gray-500">PIC</p>
                <p className="text-sm font-medium">
                  {lead.createdBy?.name || "N/A"}
                </p>
              </div>
            </div>

            {/* Team (AssignedUsers) */}
            <div className="flex items-center gap-2">
              <UsersIcon className="w-4 h-4 text-[#5A4FB5]" />
              <div>
                <p className="text-xs text-gray-500">Team</p>
                <div className="flex items-center gap-1">
                  {lead.assignedUsers && lead.assignedUsers.length > 0 ? (
                    <p className="text-sm font-medium">
                      {lead.assignedUsers.map((user) => user.name).join(", ")}
                    </p>
                  ) : (
                    <p className="text-sm font-medium text-gray-500 italic">
                      Unassigned
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {/* Left Sidebar - Summary */}
        <div className="lg:col-span-1">
          <LeadSummary lead={lead} onEdit={() => setIsEditSummaryOpen(true)} />
        </div>

        {/* Right Content - Activities */}
        <div className="lg:col-span-2">
          <LeadActivities leadId={leadId} />
        </div>
      </div>

      <DeleteLeadDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        leadTitle={lead?.title}
        onConfirm={handleDelete}
      />

      <EditSummaryModal
        open={isEditSummaryOpen}
        onOpenChange={setIsEditSummaryOpen}
        lead={lead}
        // 3. Now fetchLead exists and will trigger SWR revalidation
        onLeadUpdated={fetchLead}
      />
    </div>
  );
}
