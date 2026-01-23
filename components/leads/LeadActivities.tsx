"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Plus, Loader2 } from "lucide-react";
import { FunnelIcon } from "@heroicons/react/24/solid";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Import View Components
import NotesView from "./NotesView";
import MeetingView from "./MeetingView";
import CallView from "./CallView";
import EmailView from "./EmailView";
import InvoiceView from "./InvoiceView";
import ActivityTimelineView from "./ActivityTimelineView";

// Import Modals
import AddNotesModal from "./AddNotesModal";
import AddMeetingModal from "./AddMeetingModal";
import AddCallModal from "./AddCallModal";
import AddEmailModal from "./AddEmailModal";
import AddInvoiceModal from "./AddInvoiceModal";
import AddActivityTimelineModal from "./AddActivityTimelineModal";
import InvoicePreviewModal from "./InvoicePreviewModal";
// ✅ IMPORT MODAL DELETE BARU
import { DeleteActivityModal } from "./DeleteActivityModal";

import useSWR from "swr";
import { fetcher } from "@/lib/fetcher";
import { LeadActivity, TeamMember, Lead } from "@/lib/types";
import { toast } from "sonner";

interface LeadActivitiesProps {
  onAddActivity?: () => void;
  leadId: string;
  
}

const tabs = [
  { id: "timeline", label: "Activity Timeline" },
  { id: "notes", label: "Notes" },
  { id: "meeting", label: "Meeting" },
  { id: "call", label: "Call" },
  { id: "email", label: "E-mail" },
  { id: "invoice", label: "Invoice" },
];

// Tipe untuk target penghapusan
type DeleteType = "NOTE" | "MEETING" | "CALL" | "EMAIL" | "INVOICE";
type DeleteTarget = {
  id: string;
  type: DeleteType;
} | null;

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function LeadActivities({ leadId }: LeadActivitiesProps) {
  // --- LOGIKA BACA URL ---
  const searchParams = useSearchParams();
  const tabFromUrl = searchParams.get("tab");

  const [activeTab, setActiveTab] = useState("timeline");

  useEffect(() => {
    if (tabFromUrl) {
      const isValidTab = tabs.some((t) => t.id === tabFromUrl);
      if (isValidTab) {
        setActiveTab(tabFromUrl);
      }
    }
  }, [tabFromUrl]);

  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("all");
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);

  // Modal states Add/Edit
  const [isAddNotesOpen, setIsAddNotesOpen] = useState(false);
  const [isAddMeetingOpen, setIsAddMeetingOpen] = useState(false);
  const [isAddCallOpen, setIsAddCallOpen] = useState(false);
  const [isAddEmailOpen, setIsAddEmailOpen] = useState(false);
  const [isAddInvoiceOpen, setIsAddInvoiceOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isAddActivityOpen, setIsAddActivityOpen] = useState(false);

  // ✅ STATE BARU UNTUK DELETE (FIX BLINK ISSUE)
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget>(null); // Data yang mau dihapus
  const [isDeleteOpen, setIsDeleteOpen] = useState(false); // Status Buka/Tutup Modal
  const [isDeleting, setIsDeleting] = useState(false);

  // State ID Terpilih untuk Edit
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [selectedMeetingId, setSelectedMeetingId] = useState<string | null>(
    null,
  );
  const [selectedCallId, setSelectedCallId] = useState<string | null>(null);
  const [selectedEmailId, setSelectedEmailId] = useState<string | null>(null);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(
    null,
  );

  const { data: lead } = useSWR<Lead>(`${API_URL}/leads/${leadId}`, fetcher);

  // --- SWR Hooks ---
  const {
    data: activities,
    error: activitiesError,
    isLoading: activitiesLoading,
    mutate: mutateActivities,
  } = useSWR<LeadActivity[]>(`${API_URL}/leads/${leadId}/activities`, fetcher);

  const {
    data: notes,
    error: notesError,
    isLoading: notesLoading,
    mutate: mutateNotes,
  } = useSWR<LeadActivity[]>(`${API_URL}/leads/${leadId}/notes`, fetcher);

  const {
    data: meetings,
    error: meetingsError,
    isLoading: meetingsLoading,
    mutate: mutateMeetings,
  } = useSWR<LeadActivity[]>(`${API_URL}/leads/${leadId}/meetings`, fetcher);

  const {
    data: calls,
    error: callsError,
    isLoading: callsLoading,
    mutate: mutateCalls,
  } = useSWR<LeadActivity[]>(`${API_URL}/leads/${leadId}/calls`, fetcher);

  const {
    data: emails,
    error: emailsError,
    isLoading: emailsLoading,
    mutate: mutateEmails,
  } = useSWR<LeadActivity[]>(`${API_URL}/leads/${leadId}/emails`, fetcher);

  const {
    data: invoices,
    error: invoicesError,
    isLoading: invoicesLoading,
    mutate: mutateInvoices,
  } = useSWR<LeadActivity[]>(`${API_URL}/leads/${leadId}/invoices`, fetcher);

  const { data: salesTeam, isLoading: salesTeamLoading } = useSWR<TeamMember[]>(
    `${API_URL}/sales`,
    fetcher,
  );

  // --- Handlers Added ---
  const refreshAll = () => {
    mutateActivities();
    mutateNotes();
    mutateMeetings();
    mutateCalls();
    mutateEmails();
    mutateInvoices();
  };

  const handleNoteAdded = () => refreshAll();
  const handleMeetingAdded = () => refreshAll();
  const handleCallAdded = () => refreshAll();
  const handleEmailAdded = () => refreshAll();
  const handleInvoiceAdded = () => refreshAll();

  // --- Handlers Edit ---
  const handleEditNote = (noteId: string) => {
    setSelectedNoteId(noteId);
    setIsAddNotesOpen(true);
  };
  const handleEditMeeting = (meetingId: string) => {
    setSelectedMeetingId(meetingId);
    setIsAddMeetingOpen(true);
  };
  const handleEditCall = (callId: string) => {
    setSelectedCallId(callId);
    setIsAddCallOpen(true);
  };
  const handleEditEmail = (emailId: string) => {
    setSelectedEmailId(emailId);
    setIsAddEmailOpen(true);
  };
  const handleEditInvoice = (invoiceId: string) => {
    setSelectedInvoiceId(invoiceId);
    setIsAddInvoiceOpen(true);
  };
  const handlePreviewInvoice = (invoiceId: string) => {
    setSelectedInvoiceId(invoiceId);
    setIsPreviewOpen(true);
  };

  // ✅ HANDLER DELETE TERPUSAT (UPDATED)
  const requestDelete = (id: string, type: DeleteType) => {
    setDeleteTarget({ id, type }); // 1. Set Data
    setIsDeleteOpen(true); // 2. Buka Modal
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;

    setIsDeleting(true);
    const { id, type } = deleteTarget;
    const token = sessionStorage.getItem("token");

    // Optimistic Update Helpers
    const filterItem = (items: LeadActivity[] | undefined) =>
      items?.filter((i) => i.id !== id);

    try {
      let endpoint = "";

      // Tentukan endpoint & lakukan optimistic update berdasarkan tipe
      switch (type) {
        case "NOTE":
          endpoint = `${API_URL}/leads/${leadId}/notes/${id}`;
          mutateNotes(filterItem(notes), false);
          break;
        case "MEETING":
          endpoint = `${API_URL}/leads/${leadId}/meetings/${id}`;
          mutateMeetings(filterItem(meetings), false);
          break;
        case "CALL":
          endpoint = `${API_URL}/leads/${leadId}/calls/${id}`;
          mutateCalls(filterItem(calls), false);
          break;
        case "EMAIL":
          endpoint = `${API_URL}/leads/${leadId}/emails/${id}`;
          mutateEmails(filterItem(emails), false);
          break;
        case "INVOICE":
          endpoint = `${API_URL}/leads/${leadId}/invoices/${id}`;
          mutateInvoices(filterItem(invoices), false);
          break;
      }

      // Update Activity Timeline juga secara optimis
      mutateActivities(filterItem(activities), false);

      // Eksekusi ke API
      const res = await fetch(endpoint, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 403) {
         // Langsung munculkan toast disini
         toast.error(
            <span className="text-sm text-gray-600">
              <span className="font-bold text-gray-950">Notification : </span>
              <span className="font-normal">
                Permission denied. Only the creator or Admin can delete this.
              </span>
            </span>
         );
         refreshAll();
         return; 
      }

      // 2. Cek Token Basi (401)
      if (res.status === 401) {
         toast.error("Session expired. Please login again.");
         refreshAll();
         return; 
      }

      // 3. Error Lainnya (Baru pakai throw buat error tak terduga)
      if (!res.ok) {
         const errorData = await res.json().catch(() => ({}));
         throw new Error(errorData.error || `Failed to delete ${type.toLowerCase()}`);
      }

      toast.success(
        <span className="text-sm text-gray-600">
          <span className="font-bold text-gray-950">Notification : </span>
          <span className="font-normal">
            {/* Logika huruf besar di awal tetap jalan */}
            {type.charAt(0) + type.slice(1).toLowerCase()} deleted successfully.
          </span>
        </span>,
      );

      // Revalidasi data asli
      refreshAll();
    } catch (err: any) {
      console.error(err);
      const errorMessage = err.message || `Failed to delete ${type.toLowerCase()}.`;

      toast.error(
        <span className="text-sm text-gray-600">
          <span className="font-bold text-gray-950">Notification : </span>
          <span className="font-normal">
             {errorMessage}
          </span>
        </span>
      );
      // Rollback data jika gagal
      refreshAll();
    } finally {
      setIsDeleting(false);
      setIsDeleteOpen(false); // ✅ Tutup modal via boolean (Data jangan di null kan dulu agar tidak blink)
    }
  };

  // --- Handlers Update (Existing) ---
  const handleUpdateCall = async (callId: string, updateData: any) => {
    if (!calls) return;
    const call = calls.find((c) => c.id === callId);
    if (!call) return;

    const currentMeta = call.meta || {};
    const newMeta = { ...currentMeta, ...updateData };

    mutateCalls(
      calls.map((c) => (c.id === callId ? { ...c, meta: newMeta } : c)),
      false,
    );
    if (activities) {
      mutateActivities(
        activities.map((a) => (a.id === callId ? { ...a, meta: newMeta } : a)),
        false,
      );
    }

    try {
      const token = sessionStorage.getItem("token");
      const endpoint = `${API_URL}/leads/${leadId}/calls/${callId}`;
      const payload = {
        type: call.type,
        title: call.title || call.content,
        content: call.content || call.title,
        description: call.description,
        scheduledAt: call.scheduledAt,
        meta: newMeta,
      };

      const res = await fetch(endpoint, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (res.status === 403) {
        toast.error(
            <span className="text-sm text-gray-600">
              <span className="font-bold text-gray-950">Notification : </span>
              <span className="font-normal">
                Permission denied. Only the creator or Admin can edit this.
              </span>
            </span>
        );
        refreshAll(); // Balikin data lama
        return; // 🛑 STOP DISINI (Jangan lanjut ke throw)
      }

      // 2. Cek Token (401) -> LANGSUNG TOAST & RETURN
      if (res.status === 401) {
        toast.error("Session expired. Please login again.");
        refreshAll();
        return; // 🛑 STOP DISINI
      }

      // 3. Error Lainnya (Baru pakai throw karena ini error tak terduga)
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Server rejected update");
      }

      toast.success(
        <span className="text-sm text-gray-600">
          <span className="font-bold text-gray-950">Notification : </span>
          <span className="font-normal">Call updated successfully.</span>
        </span>,
      );
      refreshAll();
    } catch (err: any) {
     console.error("Update failed:", err);
      
      // Ambil pesan error spesifik yang kita lempar di atas
      const errorMessage = err.message || "Failed to update call.";

      toast.error(
        <span className="text-sm text-gray-600">
          <span className="font-bold text-gray-950">Notification : </span>
          <span className="font-normal">
            {/* Tampilkan pesan spesifik di sini */}
            {errorMessage}
          </span>
        </span>,
      );
      refreshAll();
    }
  };

  const handleUpdateInvoiceStatus = async (
    invoiceId: string,
    newStatus: string,
  ) => {
    const targetInvoice = invoices?.find((inv) => inv.id === invoiceId);
    if (!targetInvoice) return;

    const oldMeta = targetInvoice.meta || {};
    const fullPayload = {
      ...oldMeta,
      status: newStatus,
    };

    try {
      const token = sessionStorage.getItem("token");
      const res = await fetch(
        `${API_URL}/leads/${leadId}/invoices/${invoiceId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(fullPayload),
        },
      );

      if (!res.ok) throw new Error("Failed to update status");

      toast.success(
        <span className="text-sm text-gray-600">
          <span className="font-bold text-gray-950">Notification : </span>
          <span className="font-normal">
            Status updated to {newStatus.replace(/_/g, " ")}.
          </span>
        </span>,
      );
      refreshAll();
    } catch (error) {
      console.error(error);
      toast.error(
        <span className="text-sm text-gray-600">
          <span className="font-bold text-gray-950">Notification : </span>
          <span className="font-normal">Failed to update status.</span>
        </span>,
      );
      refreshAll();
    }
  };

  // --- Filters & Search Logic ---
  const toggleTypeFilter = (type: string) => {
    setSelectedTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type],
    );
  };
  const toggleStatusFilter = (status: string) => {
    setSelectedStatuses((prev) =>
      prev.includes(status)
        ? prev.filter((s) => s !== status)
        : [...prev, status],
    );
  };

  const getFilteredData = (data: LeadActivity[] | undefined) => {
    if (!data) return [];
    let filtered = [...data];

    if (searchQuery) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter((item: any) => {
        const content = (item.content || "").toLowerCase();
        const description = (
          item.description ||
          item.meta?.description ||
          ""
        ).toLowerCase();
        const title = (item.title || item.meta?.title || "").toLowerCase();
        const subject = (
          item.subject ||
          item.meta?.subject ||
          ""
        ).toLowerCase();
        const status = (item.status || item.meta?.status || "").toLowerCase();
        const location = (
          item.location ||
          item.meta?.location ||
          ""
        ).toLowerCase();
        const invoiceNo = (item.meta?.invoiceNumber || "").toLowerCase();
        const attendeesName = Array.isArray(item.attendees)
          ? item.attendees
              .map((a: any) => a.name || "")
              .join(" ")
              .toLowerCase()
          : "";

        return (
          content.includes(query) ||
          description.includes(query) ||
          title.includes(query) ||
          subject.includes(query) ||
          status.includes(query) ||
          location.includes(query) ||
          invoiceNo.includes(query) ||
          attendeesName.includes(query)
        );
      });
    }

    if (dateFilter !== "all") {
      const now = new Date();
      now.setHours(0, 0, 0, 0);

      filtered = filtered.filter((item) => {
        const itemDate = new Date(item.createdAt);
        itemDate.setHours(0, 0, 0, 0);

        switch (dateFilter) {
          case "today":
            return itemDate.getTime() === now.getTime();
          case "yesterday":
            const yesterday = new Date(now);
            yesterday.setDate(now.getDate() - 1);
            return itemDate.getTime() === yesterday.getTime();
          case "7days":
            const sevenDaysAgo = new Date(now);
            sevenDaysAgo.setDate(now.getDate() - 7);
            return itemDate >= sevenDaysAgo;
          case "30days":
            const thirtyDaysAgo = new Date(now);
            thirtyDaysAgo.setDate(now.getDate() - 30);
            return itemDate >= thirtyDaysAgo;
          case "this_month":
            return (
              itemDate.getMonth() === now.getMonth() &&
              itemDate.getFullYear() === now.getFullYear()
            );
          case "last_month":
            const lastMonth = new Date(now);
            lastMonth.setMonth(now.getMonth() - 1);
            return (
              itemDate.getMonth() === lastMonth.getMonth() &&
              itemDate.getFullYear() === lastMonth.getFullYear()
            );
          default:
            return true;
        }
      });
    }

    if (activeTab === "timeline" && selectedTypes.length > 0) {
      filtered = filtered.filter((item) => selectedTypes.includes(item.type));
    }

    if (activeTab === "invoice" && selectedStatuses.length > 0) {
      filtered = filtered.filter((item) => {
        const status = (item.meta?.status || "draft").toLowerCase();
        return selectedStatuses.includes(status);
      });
    }

    return filtered;
  };

  const getSearchPlaceholder = () => {
    switch (activeTab) {
      case "invoice":
        return "Search invoice no or status";
      case "meeting":
        return "Search meeting title";
      case "email":
        return "Search email subject";
      case "notes":
        return "Search notes content";
      case "call":
        return "Search call title";
      default:
        return "Search activities";
    }
  };

  const [isFocused, setIsFocused] = useState(false);
  const isActive = isFocused || searchQuery.length > 0;

  // --- RENDER CONTENT ---
  const renderTabContent = () => {
    const isLoading =
      activitiesLoading ||
      notesLoading ||
      meetingsLoading ||
      callsLoading ||
      emailsLoading ||
      invoicesLoading ||
      salesTeamLoading;

    if (isLoading) {
      return (
        <div className="flex justify-center items-center h-full min-h-[200px]">
          <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
        </div>
      );
    }

    switch (activeTab) {
      case "notes":
        return (
          <NotesView
            notes={getFilteredData(notes)}
            error={notesError}
            onEditNote={handleEditNote}
            onDeleteNote={(id) => requestDelete(id, "NOTE")} // ✅ Pakai requestDelete
          />
        );
      case "meeting":
        return (
          <MeetingView
            meetings={getFilteredData(meetings)}
            error={meetingsError}
            onEditMeeting={handleEditMeeting}
            onDeleteMeeting={(id) => requestDelete(id, "MEETING")} // ✅ Pakai requestDelete
            salesTeam={salesTeam}
          />
        );
      case "call":
        return (
          <CallView
            calls={getFilteredData(calls)}
            error={callsError}
            onEditCall={handleEditCall}
            onDeleteCall={(id) => requestDelete(id, "CALL")} // ✅ Pakai requestDelete
            onUpdateCall={handleUpdateCall}
          />
        );
      case "email":
        return (
          <EmailView
            emails={getFilteredData(emails)}
            error={emailsError}
            onEditEmail={handleEditEmail}
            onDeleteEmail={(id) => requestDelete(id, "EMAIL")} // ✅ Pakai requestDelete
          />
        );
      case "invoice":
        return (
          <InvoiceView
            invoices={getFilteredData(invoices)}
            error={invoicesError}
            onEditInvoice={handleEditInvoice}
            onDeleteInvoice={(id) => requestDelete(id, "INVOICE")} // ✅ Pakai requestDelete
            onPreviewInvoice={handlePreviewInvoice}
            onUpdateStatus={handleUpdateInvoiceStatus}
          />
        );
      default:
        return (
          <ActivityTimelineView
            activities={getFilteredData(activities)}
            error={activitiesError}
            teamMembers={salesTeam}
          />
        );
    }
  };

  const getTabCount = (tabId: string) => {
    if (tabId === "timeline") return activities?.length || null;
    if (tabId === "notes") return notes?.length || null;
    if (tabId === "meeting") return meetings?.length || null;
    if (tabId === "call") return calls?.length || null;
    if (tabId === "email") return emails?.length || null;
    if (tabId === "invoice") return invoices?.length || null;
    return null;
  };

  return (
    <Card className="shadow-sm border border-gray-200 overflow-hidden flex flex-col h-full bg-white">
      {/* Header Search */}
      <div className="ml-3 mr-3 bg-white">
        <div className="relative">
          {isActive && (
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#CAA9FF] stroke-[2.5] animate-in fade-in duration-200" />
          )}
          <Input
            type="text"
            placeholder={getSearchPlaceholder()}
            className={`pr-8 h-9 text-sm rounded-full transition-all duration-200 outline-none focus-visible:ring-0 
        ${
          isActive
            ? "pl-9 bg-white border-2 !border-[#CAA9FF] placeholder:text-gray-400 text-gray-900 shadow-sm"
            : "pl-4 bg-[#5A4FB5]/5 border border-[#5A4FB5]/20 backdrop-blur-md placeholder:text-gray-500 text-gray-900"
        }
      `}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="w-full bg-white h-11 px-4">
        <div className="flex w-full h-11 border-b-2 border-gray-200">
          {tabs.map((tab) => {
            const count = getTabCount(tab.id);
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setSearchQuery("");
                  setSelectedTypes([]);
                  setSelectedStatuses([]);
                  setDateFilter("all");
                }}
                className={`
                  group flex-1 flex items-center justify-center gap-2 h-11 text-sm transition-all whitespace-nowrap
                  ${
                    isActive
                      ? "text-gray-900 border-b-2 border-gray-900 font-semibold"
                      : "text-gray-500 hover:text-gray-800 border-b-2 border-transparent font-medium"
                  }
                `}
              >
                {tab.label}
                {count !== null && count > 0 && (
                  <Badge
                    variant="secondary"
                    className={`h-5 px-1.5 text-[10px] rounded-full transition-colors ${
                      isActive
                        ? "bg-[#5A4FB5]/10 text-gray-900 font-bold"
                        : "bg-gray-100 text-gray-500 group-hover:text-gray-800"
                    }`}
                  >
                    {count}
                  </Badge>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Toolbar Filter */}
      <div className="flex items-center justify-start gap-3 pl-4 pb-3 border-b border-gray-100 bg-white">
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="brandInverse"
              className={`gap-2 ${
                dateFilter !== "all" ||
                selectedTypes.length > 0 ||
                selectedStatuses.length > 0
                  ? "bg-[#5A4FB5]/10 backdrop-blur-sm border-[#CAA9FF] text-[#5A4FB5] shadow-sm"
                  : ""
              }`}
            >
              <FunnelIcon className="w-4 h-4" /> Filters
              {(dateFilter !== "all" ||
                selectedTypes.length > 0 ||
                selectedStatuses.length > 0) && (
                <Badge
                  variant="secondary"
                  className="h-5 px-1.5 rounded-full ml-1 text-[10px] font-semibold bg-[#5A4FB5]/20 text-[#5A4FB5]"
                >
                  {(dateFilter !== "all" ? 1 : 0) +
                    selectedTypes.length +
                    selectedStatuses.length}
                </Badge>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-64 p-4">
            <div className="space-y-4">
              <div className="space-y-2">
                <h4 className="font-medium text-sm">Time Range</h4>
                <Select value={dateFilter} onValueChange={setDateFilter}>
                  <SelectTrigger className="w-full h-8 text-xs">
                    <SelectValue placeholder="Select range" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Time</SelectItem>
                    <SelectItem value="today">Today</SelectItem>
                    <SelectItem value="yesterday">Yesterday</SelectItem>
                    <SelectItem value="7days">Last 7 Days</SelectItem>
                    <SelectItem value="30days">Last 30 Days</SelectItem>
                    <SelectItem value="this_month">This Month</SelectItem>
                    <SelectItem value="last_month">Last Month</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {activeTab === "invoice" && (
                <>
                  <Separator />
                  <div className="space-y-2">
                    <h4 className="font-medium text-sm">Invoice Status</h4>
                    <div className="grid gap-2">
                      {["draft", "sent", "pending", "paid", "overdue"].map(
                        (status) => (
                          <div
                            key={status}
                            className="flex items-center space-x-2"
                          >
                            <Checkbox
                              id={`status-${status}`}
                              checked={selectedStatuses.includes(status)}
                              onCheckedChange={() => toggleStatusFilter(status)}
                            />
                            <Label
                              htmlFor={`status-${status}`}
                              className="text-sm font-normal capitalize cursor-pointer"
                            >
                              {status}
                            </Label>
                          </div>
                        ),
                      )}
                    </div>
                  </div>
                </>
              )}

              {activeTab === "timeline" && (
                <>
                  <Separator />
                  <div className="space-y-2">
                    <h4 className="font-medium text-sm">Activity Type</h4>
                    <div className="grid gap-2">
                      {["NOTE", "MEETING", "CALL", "EMAIL", "INVOICE"].map(
                        (type) => (
                          <div
                            key={type}
                            className="flex items-center space-x-2"
                          >
                            <Checkbox
                              id={`type-${type}`}
                              checked={selectedTypes.includes(type)}
                              onCheckedChange={() => toggleTypeFilter(type)}
                            />
                            <Label
                              htmlFor={`type-${type}`}
                              className="text-sm font-normal capitalize cursor-pointer"
                            >
                              {type.toLowerCase()}
                            </Label>
                          </div>
                        ),
                      )}
                    </div>
                  </div>
                </>
              )}

              <Button
                variant="brandInverse"
                size="sm"
                className="w-full text-xs h-8"
                onClick={() => {
                  setDateFilter("all");
                  setSelectedTypes([]);
                  setSelectedStatuses([]);
                }}
              >
                Reset Filters
              </Button>
            </div>
          </PopoverContent>
        </Popover>

        {activeTab === "timeline" && (
          <Button
            variant="brand"
            className="gap-2 px-4 h-9"
            onClick={() => setIsAddActivityOpen(true)}
          >
            <Plus className="w-3.5 h-3.5" /> Activity
          </Button>
        )}
        {activeTab === "notes" && (
          <Button
            variant="brand"
            className="gap-2 px-4 h-9"
            onClick={() => setIsAddNotesOpen(true)}
          >
            <Plus className="w-3.5 h-3.5" /> Note
          </Button>
        )}
        {activeTab === "meeting" && (
          <Button
            variant="brand"
            className="gap-2 px-4 h-9"
            onClick={() => setIsAddMeetingOpen(true)}
          >
            <Plus className="w-3.5 h-3.5" /> Meeting
          </Button>
        )}
        {activeTab === "call" && (
          <Button
            variant="brand"
            className="gap-2 px-4 h-9"
            onClick={() => setIsAddCallOpen(true)}
          >
            <Plus className="w-3.5 h-3.5" /> Call
          </Button>
        )}
        {activeTab === "email" && (
          <Button
            variant="brand"
            className="gap-2 px-4 h-9"
            onClick={() => setIsAddEmailOpen(true)}
          >
            <Plus className="w-3.5 h-3.5" /> Email
          </Button>
        )}
        {activeTab === "invoice" && (
          <Button
            variant="brand"
            className="gap-2 px-4 h-9"
            onClick={() => setIsAddInvoiceOpen(true)}
          >
            <Plus className="w-3.5 h-3.5" /> Invoice
          </Button>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 bg-gray-50/50 p-3 py-0 pb-3 overflow-y-auto min-h-[500px]">
        {renderTabContent()}
      </div>

      {/* --- Modals Add/Edit --- */}

      <AddNotesModal
        open={isAddNotesOpen}
        onOpenChange={(open) => {
          setIsAddNotesOpen(open);
          if (!open) setSelectedNoteId(null);
        }}
        leadId={leadId}
        noteId={selectedNoteId}
        onNoteAdded={handleNoteAdded}
      />

      <AddMeetingModal
        open={isAddMeetingOpen}
        onOpenChange={(open) => {
          setIsAddMeetingOpen(open);
          if (!open) setSelectedMeetingId(null);
        }}
        leadId={leadId}
        meetingId={selectedMeetingId}
        onMeetingAdded={handleMeetingAdded}
      />

      <AddCallModal
        open={isAddCallOpen}
        onOpenChange={(open) => {
          setIsAddCallOpen(open);
          if (!open) setSelectedCallId(null);
        }}
        leadId={leadId}
        callId={selectedCallId}
        onCallAdded={handleCallAdded}
      />

      <AddEmailModal
        open={isAddEmailOpen}
        onOpenChange={(open) => {
          setIsAddEmailOpen(open);
          if (!open) setSelectedEmailId(null);
        }}
        leadId={leadId}
        emailId={selectedEmailId}
        onEmailAdded={handleEmailAdded}
      />

      <AddInvoiceModal
        open={isAddInvoiceOpen}
        onOpenChange={(open) => {
          setIsAddInvoiceOpen(open);
          if (!open) setSelectedInvoiceId(null);
        }}
        leadId={leadId}
        invoiceId={selectedInvoiceId}
        onInvoiceAdded={handleInvoiceAdded}
        lead={lead}
      />

      <InvoicePreviewModal
        open={isPreviewOpen}
        onOpenChange={(open) => {
          setIsPreviewOpen(open);
          if (!open) setSelectedInvoiceId(null);
        }}
        leadId={leadId}
        invoiceId={selectedInvoiceId}
        onEditInvoice={handleEditInvoice}
      />

      <AddActivityTimelineModal
        open={isAddActivityOpen}
        onOpenChange={setIsAddActivityOpen}
        onOpenNote={() => setIsAddNotesOpen(true)}
        onOpenMeeting={() => setIsAddMeetingOpen(true)}
        onOpenCall={() => setIsAddCallOpen(true)}
        onOpenEmail={() => setIsAddEmailOpen(true)}
        onOpenInvoice={() => {
          setSelectedInvoiceId(null);
          setIsAddInvoiceOpen(true);
        }}
      />

      {/* ✅ MODAL DELETE (Unified & Blink Fix) */}
      <DeleteActivityModal
        open={isDeleteOpen} // 1. Pakai boolean state
        onOpenChange={setIsDeleteOpen} // 2. Hanya ubah boolean saat close
        onConfirm={handleConfirmDelete}
        loading={isDeleting}
        title={`Delete ${
          deleteTarget
            ? deleteTarget.type.charAt(0) +
              deleteTarget.type.slice(1).toLowerCase()
            : "Item"
        }?`}
        description={`Are you sure you want to delete this ${
          deleteTarget?.type.toLowerCase() || "item"
        }? This action cannot be undone.`}
      />
    </Card>
  );
}
