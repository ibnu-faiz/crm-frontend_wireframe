"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Plus,
  LayoutGrid,
  List,
  ChevronLeft,
  ChevronRight,
  UserX,
  Check,
} from "lucide-react";
import {
  ArchiveBoxIcon,
  FunnelIcon,
  SparklesIcon,
  DocumentTextIcon,
} from "@heroicons/react/24/solid";
import LeadsKanban from "@/components/leads/LeadsKanban";
import CreateLeadModal from "@/components/leads/CreateLeadModal";
import DeleteLeadDialog from "@/components/leads/DeleteLeadDialog";
import WonConfirmDialog from "@/components/leads/WonConfirmDialog";
import LostConfirmDialog from "@/components/leads/LostConfirmDialog";
import LeadsDropZone from "@/components/leads/LeadsDropZone";
import SalesReportModal from "@/components/leads/SalesReportModal";
import { useLeadsByStatus } from "@/hooks/useLeads";
import { LeadStatus, Lead } from "@/lib/types";
import { toast } from "sonner";
import AIChatWidget from "@/components/ai/AIChatWidget";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  startOfMonth,
  endOfMonth,
  subMonths,
  isWithinInterval,
} from "date-fns";
import { Separator } from "@/components/ui/separator";
import { LeadsLoadingState } from "@/components/leads/LeadsSkeletons";

export default function LeadsPage() {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isViewInitialized, setIsViewInitialized] = useState(false);
  const [isAIChatOpen, setIsAIChatOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [showArchived, setShowArchived] = useState(false);

  // Hook Data
  const { grouped, stats, loading, createLead, updateLead, deleteLead } =
    useLeadsByStatus(showArchived);

  // State Dialogs
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isWonDialogOpen, setIsWonDialogOpen] = useState(false);
  const [isLostDialogOpen, setIsLostDialogOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState<{
    id: string;
    title: string;
  } | null>(null);

  // State Drag & Drop
  const [dragOverZone, setDragOverZone] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [selectedTimeFilters, setSelectedTimeFilters] = useState<string[]>([]); // Array untuk multi-select
  const [showUnassignedOnly, setShowUnassignedOnly] = useState(false);

  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
      document.title = "Leads | CRM CMLABS";
    }, []);
  

  useEffect(() => {
    // Ambil data user dari sessionStorage
    const userStr = sessionStorage.getItem("user");
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        // Cek apakah role-nya ADMIN
        setIsAdmin(user.role === "ADMIN");
      } catch (e) {
        console.error("Error reading user role", e);
      }
    }
  }, []);

  const toggleTimeFilter = (value: string) => {
    setSelectedTimeFilters(
      (prev) =>
        prev.includes(value)
          ? prev.filter((item) => item !== value) // Hapus (Uncheck)
          : [...prev, value], // Tambah (Check)
    );
  };

  const filteredGrouped: Record<string, Lead[]> = {};

  if (grouped) {
    Object.keys(grouped).forEach((key) => {
      const statusKey = key as LeadStatus;

      if (grouped[statusKey]) {
        filteredGrouped[key] = grouped[statusKey].filter((lead: Lead) => {
          // 1. Filter Archive (Bawaan lama)
          const matchesArchive = showArchived
            ? lead.isArchived === true
            : !lead.isArchived;

          // 2. Filter Unassigned (Baru)
          // Jika toggle aktif, hanya tampilkan yang assignedUsers kosong/null
          const matchesUnassigned = showUnassignedOnly
            ? !lead.assignedUsers || lead.assignedUsers.length === 0
            : true;

          // 3. Filter Waktu (Baru)
          // Asumsi filter berdasarkan 'createdAt'. Ubah ke 'dueDate' jika perlu.
          const leadDate = new Date(lead.createdAt); // Pastikan field ini benar (createdAt / dueDate)
          const now = new Date();

          let matchesTime = true;

          if (selectedTimeFilters.length > 0) {
            matchesTime = false; // Default false, akan jadi true jika cocok salah satu

            // A. Cek THIS MONTH
            if (selectedTimeFilters.includes("THIS_MONTH")) {
              const isThisMonth = isWithinInterval(leadDate, {
                start: startOfMonth(now),
                end: endOfMonth(now),
              });
              if (isThisMonth) matchesTime = true;
            }

            // B. Cek LAST MONTH
            if (selectedTimeFilters.includes("LAST_MONTH")) {
              const lastMonth = subMonths(now, 1);
              const isLastMonth = isWithinInterval(leadDate, {
                start: startOfMonth(lastMonth),
                end: endOfMonth(lastMonth),
              });
              if (isLastMonth) matchesTime = true;
            }

            // C. Cek 3RD MONTH (2 Bulan Lalu)
            // Contoh: Sekarang Januari. Last=Des. 3rd=November.
            if (selectedTimeFilters.includes("3RD_MONTH")) {
              const thirdMonth = subMonths(now, 2);
              const isThirdMonth = isWithinInterval(leadDate, {
                start: startOfMonth(thirdMonth),
                end: endOfMonth(thirdMonth),
              });
              if (isThirdMonth) matchesTime = true;
            }
          }

          // Gabungkan semua kondisi
          return matchesArchive && matchesUnassigned && matchesTime;
        });
      }
    });
  }

  const allFilteredLeads = grouped ? Object.values(filteredGrouped).flat() : [];
  const displayedTotalLeads = allFilteredLeads.length;
  const displayedTotalValue = allFilteredLeads.reduce((sum, lead) => {
    return sum + (Number(lead.value) || 0);
  }, 0);
  const hasActiveFilters = selectedTimeFilters.length > 0;

  const handleArchiveLead = async (id: string) => {
    try {
      await updateLead(id, { isArchived: !showArchived } as any);

      // 👇 CONTOH LARGE (Ada Description)
      // Ini akan pakai warna HIJAU (Success) sesuai config layout
      toast.success(showArchived ? "Lead Restored" : "Lead Archived", {
        description: showArchived
          ? "Lead has been moved back to active list."
          : "Lead has been moved to archive safely.",
      });
    } catch (error) {
      console.error(error);
      toast.error("Action failed", {
        description: "Please check your connection and try again.",
      });
    }
  };

  // --- Logic Drag Drop Handlers (Bubbling) ---
  const handleDragStart = () => {
    setIsDragging(true);
  };

  const handleDragEnd = () => {
    setIsDragging(false);
    setDragOverZone(null);
  };

  const handleDragOver = (e: React.DragEvent, zone: string) => {
    e.preventDefault();
    setDragOverZone(zone);
  };

  const handleDragLeave = () => {
    setDragOverZone(null);
  };

  const handleDrop = (e: React.DragEvent, zone: "delete" | "won" | "lost") => {
    e.preventDefault();
    setIsDragging(false);
    setDragOverZone(null);

    const leadId = e.dataTransfer.getData("leadId");
    const leadTitle = e.dataTransfer.getData("leadTitle");

    if (leadId) {
      setSelectedLead({ id: leadId, title: leadTitle });
      if (zone === "delete") setIsDeleteDialogOpen(true);
      else if (zone === "won") setIsWonDialogOpen(true);
      else if (zone === "lost") setIsLostDialogOpen(true);
    }
  };

  const handleDeleteConfirm = async () => {
    if (selectedLead) {
      try {
        await deleteLead(selectedLead.id);
        toast.success(
          <span className="text-sm text-gray-600">
            <span className="font-bold text-gray-950">Notification : </span>
            <span className="font-normal">Lead deleted successfully.</span>
          </span>,
        );
        setSelectedLead(null);
      } catch (error: any) {
        const rawMsg = error.message || "";
        const isPermissionError =
          rawMsg.includes("403") || rawMsg.includes("Request failed");

        const title = isPermissionError
          ? "Notification : "
          : "Notification : ";

        const message = isPermissionError
          ? "Access Denied. You don't have permission to delete this lead. Only the Creator or Admin can delete it."
          : rawMsg;

        toast.error(
          <span className="text-sm text-gray-600">
            <span className="font-bold text-gray-950">{title}</span>
            <span className="font-normal">{message}</span>
          </span>,
        );
      }
    }
  };

  const handleCreateSubmit = async (data: any) => {
    try {
      // 1. Panggil API Create
      await createLead(data);

      // 2. Tampilkan Notifikasi (Manual Style: Small & Bold)
      // Gunakan 'toast.success' karena ini berhasil (Hijau)
      toast.success(
        <span className="text-sm text-gray-600">
          <span className="font-bold text-gray-950">Notification : </span>
          <span className="font-normal">Lead created successfully.</span>
        </span>,
      );

      // 3. Tutup Modal
      setIsCreateModalOpen(false);
    } catch (error) {
      // Handle Error
      toast.error(
        <span className="text-sm text-gray-600">
          <span className="font-bold text-gray-950">Notification : </span>
          <span className="font-normal">Failed to create lead.</span>
        </span>,
      );
    }
  };
  const handleWonConfirm = async () => {
    if (selectedLead) {
      await updateLead(selectedLead.id, { status: LeadStatus.WON });

      // 👇 CONTOH LARGE (Success / Info)
      toast.success("Congratulations!", {
        description: `Lead "${selectedLead.title}" has been marked as WON.`,
      });

      setSelectedLead(null);
    }
  };

  const handleLostConfirm = async () => {
    if (selectedLead) {
      try {
        // 1. Panggil API
        await updateLead(selectedLead.id, { status: LeadStatus.LOST });

        // 2. Tampilkan Notifikasi (Large)
        // Kita pakai 'success' (Hijau) karena aksi "Update Data" berhasil dilakukan sistem.
        toast.success("Lead Marked as Lost", {
          description: `Lead "${selectedLead.title}" has been moved to Lost category.`,
        });

        // OPSI ALTERNATIF:
        // Jika Anda ingin warnanya MERAH (biar kerasa "Lost"), ganti jadi:
        // toast.error("Lead Lost", { description: ... });
      } catch (error) {
        // 3. Handle Error jika API gagal
        toast.error("Failed to update status", {
          description: "Please checks your internet connection.",
        });
      } finally {
        // 4. Bersihkan state & Tutup Modal
        setSelectedLead(null);
        setIsLostDialogOpen(false); // Pastikan modal tertutup
      }
    }
  };

  // Helper untuk mempercantik status
  const formatStatus = (status: string) => {
    // OPSI 1: Mapping Manual (Paling Rapi & Terkontrol)
    const statusMap: Record<string, string> = {
      LEAD_IN: "Lead In",
      CONTACTED: "Contacted",
      QUALIFIED: "Qualified",
      PROPOSAL: "Proposal",
      NEGOTIATION: "Negotiation",
      WON: "Won",
      LOST: "Lost",
    };

    // Jika ada di map, pakai itu. Jika tidak, pakai format otomatis.
    if (statusMap[status]) return statusMap[status];

    // OPSI 2: Format Otomatis (Backup)
    // Mengubah "SOME_STATUS_TEXT" menjadi "Some Status Text"
    return status
      .replace(/_/g, " ") // Ganti underscore jadi spasi
      .toLowerCase() // Kecilkan semua huruf
      .replace(/\b\w/g, (char) => char.toUpperCase()); // Huruf besar di awal kata
  };

  const handleLeadMove = async (id: string, data: any) => {
    try {
      // 1. Panggil API Inti
      await updateLead(id, data);

      // 2. Toast Notifikasi
      if (data.status) {
        // 👇 PAKAI FORMATTER DISINI
        const prettyStatus = formatStatus(data.status);

        toast.success("Lead Moved", {
          // Hasilnya: "Lead status has been updated to Negotiation."
          description: `Lead status has been updated to ${prettyStatus}.`,
        });
      }
    } catch (error) {
      toast.error("Failed to move lead");
    }
  };

  // --- Scroll Logic ---
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (scrollContainerRef.current) {
      const { current } = scrollContainerRef;
      const scrollAmount = 340;
      if (direction === "left") {
        current.scrollBy({ left: -scrollAmount, behavior: "smooth" });
      } else {
        current.scrollBy({ left: scrollAmount, behavior: "smooth" });
      }
    }
  };

  const handleScroll = () => {
    if (scrollContainerRef.current && progressBarRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } =
        scrollContainerRef.current;

      // Hitung progress (0 - 100)
      const maxScroll = scrollWidth - clientWidth;
      const progress = maxScroll > 0 ? (scrollLeft / maxScroll) * 100 : 0;

      // 3. UPDATE STYLE LANGSUNG (Bypass React State)
      // Kita langsung tembak CSS-nya, jadi React tidak perlu re-render komponen
      // Rumus Anda tadi: progress * 0.8 (karena width bar 20%)
      progressBarRef.current.style.left = `${progress * 0.8}%`;
    }
  };
  useEffect(() => {
    const savedView = sessionStorage.getItem("leadsViewMode");
    if (savedView === "grid" || savedView === "list") {
      setViewMode(savedView);
    }
    setIsViewInitialized(true);
  }, []);

  const changeViewMode = (mode: "grid" | "list") => {
    setViewMode(mode);
    sessionStorage.setItem("leadsViewMode", mode);
  };

  return (
    <div className="h-[calc(100vh-65px)] flex flex-col bg-transparent overflow-hidden relative">
      <div className="p-6 pb-0 flex-shrink-0 z-20 bg-transparent">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {showArchived ? "Archived Leads" : "Leads"}
            </h1>
            <p className="text-sm text-gray-500">
              {loading
                ? "Loading..."
                : `${displayedTotalLeads} leads • IDR ${displayedTotalValue.toLocaleString(
                    "id-ID",
                  )}`}
              {/* Opsional: Tambahkan indikator visual */}
              {hasActiveFilters && (
                <span className="ml-2 text-xs text-[#5A4FB5] font-medium">
                  (Filtered)
                </span>
              )}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="brand"
              className="gap-2"
              onClick={() => setIsCreateModalOpen(true)}
              disabled={!isAdmin} // 👈 Logika Disable: Jika bukan Admin, matikan tombol
              title={!isAdmin ? "Only Admin can add leads" : ""} // (Opsional) Tooltip saat hover
            >
              <Plus className="w-4 h-4" /> Add Lead
            </Button>
            <Button
              variant="brandInverse"
              className="gap-2"
              onClick={() => setIsReportOpen(true)}
            >
              <DocumentTextIcon className="w-4 h-4" /> Report
            </Button>
            <Button
              variant="brandInverse"
              className="gap-2"
              onClick={() => setIsAIChatOpen(!isAIChatOpen)}
            >
              <SparklesIcon className="w-4 h-4" /> AI Chat
            </Button>
          </div>
        </div>

        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            {/* 1. Tambahkan h-9 pada container grid/list view */}
            <div className="flex items-center h-9 bg-white border border-gray-200 rounded-full p-0.5 shadow-sm">
              {/* GRID BUTTON */}
              <button
                onClick={() => changeViewMode("grid")}
                // Tetap gunakan w-8 h-8 (32px).
                // Karena container h-9 (36px) dikurang padding 4px (total) = 32px, maka tombol akan pas full.
                className={`w-10 h-8 flex items-center justify-center rounded-full transition-all ${
                  viewMode === "grid"
                    ? "bg-[#5A4FB5] text-white shadow-md"
                    : "text-[#5A4FB5]  hover:bg-[#5A4FB5]/20"
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>

              {/* LIST BUTTON */}
              <button
                onClick={() => changeViewMode("list")}
                className={`w-10 h-8 flex items-center justify-center rounded-full transition-all ${
                  viewMode === "list"
                    ? "bg-[#5A4FB5] text-white shadow-md"
                    : "text-[#5A4FB5]  hover:bg-[#5A4FB5]/20"
                }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>

            {/* ARCHIVE BUTTON */}
            <Button
              variant="brandInverse"
              onClick={() => setShowArchived(!showArchived)}
              // 4. Tambahkan h-9 di sini untuk memastikan tingginya sama persis dengan container di sebelah
              className={`h-9 gap-2 ${
                showArchived
                  ? "bg-[#5A4FB5]/10 backdrop-blur-sm border-[#CAA9FF] text-[#5A4FB5] shadow-sm"
                  : ""
              }`}
            >
              <ArchiveBoxIcon className="w-4 h-4" />
              {showArchived ? "Show Active" : "Archive"}
            </Button>

            {/* --- FILTER BUTTON (MULTI SELECT UI) --- */}
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="brandInverse"
                  className={`h-9 gap-2 ${
                    selectedTimeFilters.length > 0 || showUnassignedOnly
                      ? "bg-[#5A4FB5]/10 backdrop-blur-sm border-[#CAA9FF] text-[#5A4FB5] shadow-sm"
                      : ""
                  }`}
                >
                  <FunnelIcon className="w-4 h-4" />
                  <span>Filters</span>

                  {/* Badge Counter */}
                  {(selectedTimeFilters.length > 0 || showUnassignedOnly) && (
                    <>
                      <Separator
                        orientation="vertical"
                        className="mx-1 h-4 bg-blue-200"
                      />
                      <span className="bg-[#5A4FB5]/10 text-[#5A4FB5] text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                        {selectedTimeFilters.length +
                          (showUnassignedOnly ? 1 : 0)}
                      </span>
                    </>
                  )}
                </Button>
              </PopoverTrigger>

              <PopoverContent className="w-[260px] p-0" align="end">
                <div className="p-4 space-y-4">
                  {/* HEADER */}
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium text-sm text-gray-900">
                      Filter Settings
                    </h4>
                    {(selectedTimeFilters.length > 0 || showUnassignedOnly) && (
                      <Button
                        onClick={() => {
                          setSelectedTimeFilters([]);
                          setShowUnassignedOnly(false);
                        }}
                        variant="brandInverse"
                        size="sm"
                      >
                        Reset All
                      </Button>
                    )}
                  </div>

                  <Separator />

                  {/* 1. SECTION: TIME PERIOD (CHECKBOXES) */}
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      View Leads By
                    </label>
                    <div className="grid gap-1">
                      {[
                        { value: "THIS_MONTH", label: "This Month" },
                        { value: "LAST_MONTH", label: "Last Month" },
                        { value: "3RD_MONTH", label: "2 Months Ago" },
                      ].map((option) => {
                        const isSelected = selectedTimeFilters.includes(
                          option.value,
                        );
                        return (
                          <div
                            key={option.value}
                            onClick={() => toggleTimeFilter(option.value)}
                            className={`flex items-center justify-between px-2 py-1.5 rounded-md cursor-pointer text-sm transition-colors ${
                              isSelected
                                ? "bg-[#5A4FB5]/10 text-[#5A4FB5] font-medium" // Active: Brand Light
                                : "text-gray-700 hover:bg-gray-100"
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              {/* Custom Checkbox UI */}
                              <div
                                className={`w-4 h-4 rounded border flex items-center justify-center ${
                                  isSelected
                                    ? "bg-[#5A4FB5] border-[#5A4FB5] text-white" // Active: Brand Solid
                                    : "border-gray-300 bg-white"
                                }`}
                              >
                                {isSelected && <Check className="w-3 h-3" />}
                              </div>
                              <span>{option.label}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    {selectedTimeFilters.length === 0 && (
                      <p className="text-[10px] text-gray-400 px-2 italic">
                        *Showing all time history
                      </p>
                    )}
                  </div>

                  <Separator />

                  {/* 2. SECTION: ASSIGNMENT */}
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Assignment
                    </label>
                    <div
                      onClick={() => setShowUnassignedOnly(!showUnassignedOnly)}
                      className={`flex items-center justify-between px-2 py-1.5 rounded-md cursor-pointer text-sm transition-colors ${
                        showUnassignedOnly
                          ? "bg-[#5A4FB5]/10 text-[#5A4FB5] font-medium" // Active: Brand Light
                          : "text-gray-700 hover:bg-gray-100"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <UserX className="w-3.5 h-3.5 opacity-70" />
                        <span>Unassigned Only</span>
                      </div>

                      <div
                        className={`w-4 h-4 rounded border flex items-center justify-center ${
                          showUnassignedOnly
                            ? "bg-[#5A4FB5] border-[#5A4FB5] text-white" // Active: Brand Solid
                            : "border-gray-300 bg-white"
                        }`}
                      >
                        {showUnassignedOnly && <Check className="w-3 h-3" />}
                      </div>
                    </div>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          </div>

          {viewMode === "grid" && (
            <div className="flex items-center gap-2">
              <Button
                variant="brandInverse"
                onClick={() => scroll("left")}
                className="p-2 rounded-full"
              >
                <ChevronLeft className="w-5 h-5" />
              </Button>

              <div className="w-64 h-2 bg-[#F0F2F5] rounded-full overflow-hidden relative">
                {/* 4. PASANG REF DISINI */}
                <div
                  ref={progressBarRef} // <--- Pasang Ref Bar disini
                  className="absolute top-0 left-0 h-full bg-[#5A4FB5] rounded-full"
                  style={{
                    width: "20%",
                    left: "0%", // Default awal 0
                    // transition: "left 0.1s" <-- PASTIKAN INI DIHAPUS
                  }}
                />
              </div>

              <Button
                onClick={() => scroll("right")}
                variant="brandInverse"
                className="p-2 rounded-full"
              >
                <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
          )}
        </div>
      </div>

      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-auto px-6 pb-32 scroll-smooth no-scrollbar"
        // Handler bubbling drag dari card
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        {loading || !isViewInitialized ? (
          <div
            className={`w-full h-full transition-opacity duration-200 ${
              !isViewInitialized ? "opacity-0" : "opacity-100"
            }`}
          >
            <LeadsLoadingState viewMode={viewMode} />
          </div>
        ) : (
          <LeadsKanban
            grouped={filteredGrouped}
            hasActiveFilters={
              selectedTimeFilters.length > 0 || showUnassignedOnly
            }
            stats={stats}
            onUpdateLead={handleLeadMove}
            onArchiveLead={handleArchiveLead}
            viewMode={viewMode}
          />
        )}
      </div>

      <LeadsDropZone
        isDragging={isDragging}
        dragOverZone={dragOverZone}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      />
      <SalesReportModal
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
      />

      <CreateLeadModal
        open={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
        onSubmit={handleCreateSubmit}
      />
      <DeleteLeadDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        leadTitle={selectedLead?.title}
        onConfirm={handleDeleteConfirm}
      />
      <WonConfirmDialog
        open={isWonDialogOpen}
        onOpenChange={setIsWonDialogOpen}
        leadTitle={selectedLead?.title}
        onConfirm={handleWonConfirm}
      />
      <LostConfirmDialog
        open={isLostDialogOpen}
        onOpenChange={setIsLostDialogOpen}
        leadTitle={selectedLead?.title}
        onConfirm={handleLostConfirm}
      />
      <AIChatWidget
        isOpen={isAIChatOpen}
        onClose={() => setIsAIChatOpen(false)}
      />
    </div>
  );
}
