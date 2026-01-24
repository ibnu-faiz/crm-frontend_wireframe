"use client";

import { useState } from "react";
import LeadCard from "./LeadCard";
import LeadListItem from "./LeadListItem";
import { Plus, ChevronLeft, ChevronRight } from "lucide-react";
import { Lead, LeadStatus } from "@/lib/types";
import { UpdateLeadData } from "@/lib/api/leads";
import { Button } from "@/components/ui/button";

interface LeadsKanbanProps {
  grouped: Record<string, Lead[]>;
  stats: Array<{ status: string; count: number; totalValue: number }>; // Kita tetap butuh stats untuk loading/default, tapi bukan untuk display utama
  onUpdateLead: (id: string, data: UpdateLeadData) => Promise<any>;
  onArchiveLead: (id: string) => void;
  viewMode?: "grid" | "list";
  hasActiveFilters: boolean;
}

const stageConfig = [
  {
    id: LeadStatus.LEAD_IN,
    title: "Lead In",
    color: "bg-gray-100",
    iconColor: "bg-gray-500",
  },
  {
    id: LeadStatus.CONTACT_MADE,
    title: "Contact Made",
    color: "bg-blue-100",
    iconColor: "bg-blue-500",
  },
  {
    id: LeadStatus.NEED_IDENTIFIED,
    title: "Need Identified",
    color: "bg-purple-100",
    iconColor: "bg-purple-500",
  },
  {
    id: LeadStatus.PROPOSAL_MADE,
    title: "Proposal Made",
    color: "bg-yellow-100",
    iconColor: "bg-yellow-500",
  },
  {
    id: LeadStatus.NEGOTIATION,
    title: "Negotiation",
    color: "bg-orange-100",
    iconColor: "bg-orange-500",
  },
  {
    id: LeadStatus.CONTRACT_SEND,
    title: "Contract Send",
    color: "bg-pink-100",
    iconColor: "bg-pink-500",
  },
  {
    id: LeadStatus.WON,
    title: "Won",
    color: "bg-green-100",
    iconColor: "bg-green-500",
  },
  {
    id: LeadStatus.LOST,
    title: "Lost",
    color: "bg-red-100",
    iconColor: "bg-red-500",
  },
];

export default function LeadsKanban({
  grouped,
  onUpdateLead,
  onArchiveLead,
  viewMode = "grid",
  hasActiveFilters,
}: LeadsKanbanProps) {
  const [dragOverStage, setDragOverStage] = useState<string | null>(null);
  const [historyDate, setHistoryDate] = useState(new Date());

  const changeMonth = (offset: number) => {
    const newDate = new Date(historyDate);
    newDate.setMonth(newDate.getMonth() + offset);
    setHistoryDate(newDate);
  };

  const handleDragOver = (e: React.DragEvent, stageId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverStage !== stageId) setDragOverStage(stageId);
  };

  const handleDragLeave = () => setDragOverStage(null);

  const handleDrop = async (e: React.DragEvent, newStatus: LeadStatus) => {
    e.preventDefault();
    setDragOverStage(null);
    const leadId = e.dataTransfer.getData("leadId");
    const currentStatus = e.dataTransfer.getData("leadStatus");

    if (!leadId || currentStatus === newStatus) return;

    try {
      await onUpdateLead(leadId, { status: newStatus });
    } catch (error) {
      console.error("Failed to update lead status:", error);
    }
  };

  // --- HELPER: HANYA AMBIL DATA MENTAH ---
  const getStageLeadsOnly = (stageId: string) => {
    // Ambil array leads yang SUDAH DIFILTER dari parent (filteredGrouped)
    const leads = grouped[stageId] || [];
    const isWonStage = stageId === "WON";
    const isLostStage = stageId === "LOST";
    const isCompletedStage = isWonStage || isLostStage;

    // CATATAN: Kita TIDAK mengambil totalValue/count dari props 'stats' di sini.
    // Karena 'stats' itu data global dari server (belum kena filter).

    return { leads, isCompletedStage };
  };

  // =========================================================
  // VIEW MODE: LIST
  // =========================================================
  if (viewMode === "list") {
    return (
      <div className="px-1 pb-20 space-y-4">
        {stageConfig.map((stage) => {
          const { leads: originalLeads, isCompletedStage } = getStageLeadsOnly(
            stage.id,
          );
          const isDragOver = dragOverStage === stage.id;

          // --- LOGIC DISPLAY DATA ---
          let leadsToDisplay = originalLeads;

          // Logic: Jika Stage Won/Lost DAN Filter Global MATI, kita filter manual berdasarkan bulan
          if (isCompletedStage && !hasActiveFilters) {
            leadsToDisplay = originalLeads.filter((lead: Lead) => {
              const date = new Date(
                lead.wonAt || lead.lostAt || lead.createdAt,
              );
              return (
                date.getMonth() === historyDate.getMonth() &&
                date.getFullYear() === historyDate.getFullYear()
              );
            });
          }

          // --- [PERBAIKAN UTAMA] HITUNG STATS DARI DATA YANG TAMPIL ---
          const valueToDisplay = leadsToDisplay.reduce(
            (s, l) => s + Number(l.value || 0),
            0,
          );
          const countToDisplay = leadsToDisplay.length;
          // -----------------------------------------------------------

          const now = new Date();
          const isCurrentMonth =
            historyDate.getMonth() === now.getMonth() &&
            historyDate.getFullYear() === now.getFullYear();

          return (
            <div
              key={stage.id}
              onDragOver={(e) => handleDragOver(e, stage.id)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, stage.id as LeadStatus)}
              className={`rounded-xl transition-all duration-200 ${
                isDragOver ? "ring-2 ring-[#CAA9FF] ring-offset-2" : ""
              }`}
            >
              {/* HEADER LIST */}
              <div className="bg-white px-6 py-4 rounded-t-xl border border-gray-200 border-b-0 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div
                    className={`w-1.5 h-10 rounded-full ${
                      stage.iconColor || stage.color
                    }`}
                  ></div>
                  <div>
                    <h2 className="font-bold text-base text-gray-900">
                      {stage.title}
                    </h2>
                    <p className="text-[12px] text-gray-500 font-medium mt-0.5">
                      {/* GUNAKAN VARIABEL HASIL HITUNG, BUKAN STATS */}
                      IDR {valueToDisplay.toLocaleString("en-US")}{" "}
                      <span className="mx-1.5">•</span> {countToDisplay} Leads
                    </p>
                  </div>
                </div>

                {isCompletedStage ? (
                  !hasActiveFilters ? (
                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        variant="brandInverse" // Menggunakan varian brand (Ungu Solid)
                        size="icon" // Penting: Supaya button jadi kotak/bulat presisi untuk icon
                        className="h-5 w-5 rounded-full p-0" // Override ukuran agar tetap kecil (20px) & bulat
                        onClick={() => changeMonth(-1)}
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </Button>
                      <span className="text-[10px] font-bold text-[#5A4FB5] w-15 text-center select-none">
                        {isCurrentMonth
                          ? "This Month"
                          : historyDate.toLocaleDateString("en-US", {
                              month: "short",
                              year: "numeric",
                            })}
                      </span>
                      <Button
                        type="button"
                        variant="brandInverse" // Menggunakan varian brand (Ungu Solid)
                        className="h-5 w-5 rounded-full p-0"
                        onClick={() => changeMonth(1)}
                        disabled={historyDate > new Date()}
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  ) : (
                    <div className="px-3 py-1 bg-[#5A4FB5]/10 text-[#5A4FB5] text-[10px] font-bold uppercase tracking-wider rounded-full border border-[#5A4FB5]/20">
                      Based on Filters
                    </div>
                  )
                ) : (
                  <div
                    className={`p-1.5 rounded-full ${stage.iconColor} text-white shadow-sm opacity-80`}
                  >
                    <Plus className="w-4 h-4" />
                  </div>
                )}
              </div>

              {/* BODY LIST */}
              <div className="bg-white rounded-b-xl border border-gray-200 border-t-0 shadow-sm overflow-hidden min-h-[50px]">
                {leadsToDisplay.length > 0 ? (
                  <>
                    <div className="bg-gray-50/50 px-6 py-2 border-y border-gray-200">
                      <div className="grid grid-cols-12 gap-4 text-[12px] font-bold text-gray-900 capitalize tracking-wider">
                        <div className="col-span-4">Lead Details</div>
                        <div className="col-span-3">Value</div>
                        <div className="col-span-2 text-center">
                          Priority & Client
                        </div>
                        <div className="col-span-2 text-center">
                          {isCompletedStage ? "Closed" : "Due Date"} & Team
                        </div>
                        <div className="col-span-1 text-center">Action</div>
                      </div>
                    </div>
                    <div className="divide-y divide-gray-100">
                      {leadsToDisplay.map((lead) => (
                        <LeadListItem
                          key={lead.id}
                          lead={lead}
                          onArchive={onArchiveLead}
                          isDragDisabled={isCompletedStage}
                        />
                      ))}
                    </div>
                  </>
                ) : isDragOver ? (
                  <div className="h-30 m-2 rounded-lg border-2 border-dashed border-[#5A4FB5]/50 bg-[#5A4FB5]/10 text-[#5A4FB5] backdrop-blur-sm shadow-[0_0_15px_rgba(90,79,181,0.5)] flex flex-col items-center justify-center animate-in fade-in">
                    <span className="font-bold text-sm mb-1 animate-pulse">
                      Drop here
                    </span>
                    <span className="text-xs opacity-90">
                      to move to {stage.title}
                    </span>
                  </div>
                ) : (
                  <div className="py-6 flex items-center justify-center bg-gray-50/30">
                    <p className="text-[12px] italic text-gray-600 font-medium px-4 text-center opacity-80">
                      {isCompletedStage && !hasActiveFilters
                        ? `No data in ${historyDate.toLocaleDateString(
                            "en-US",
                            { month: "long" },
                          )}`
                        : "No leads in this stage yet"}
                    </p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  // =========================================================
  // VIEW MODE: GRID (KANBAN)
  // =========================================================
  return (
    <div className="flex gap-3 pb-20 min-w-max px-1 items-stretch">
      {stageConfig.map((stage) => {
        const { leads: originalLeads, isCompletedStage } = getStageLeadsOnly(
          stage.id,
        );
        const isDragOver = dragOverStage === stage.id;

        // --- LOGIC DISPLAY DATA ---
        let leadsToDisplay = originalLeads;

        if (isCompletedStage && !hasActiveFilters) {
          leadsToDisplay = originalLeads.filter((lead: Lead) => {
            const date = new Date(lead.wonAt || lead.lostAt || lead.createdAt);
            return (
              date.getMonth() === historyDate.getMonth() &&
              date.getFullYear() === historyDate.getFullYear()
            );
          });
        }

        // --- [PERBAIKAN UTAMA] HITUNG STATS DARI DATA YANG TAMPIL ---
        const valueToDisplay = leadsToDisplay.reduce(
          (s, l) => s + Number(l.value || 0),
          0,
        );
        const countToDisplay = leadsToDisplay.length;
        // -----------------------------------------------------------

        const now = new Date();
        const isCurrentMonth =
          historyDate.getMonth() === now.getMonth() &&
          historyDate.getFullYear() === now.getFullYear();

        return (
          <div
            key={stage.id}
            className="flex-shrink-0 w-80 flex flex-col gap-4 relative"
            onDragOver={(e) => handleDragOver(e, stage.id)}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, stage.id as LeadStatus)}
          >
            {/* HEADER GRID */}
            <div className="sticky top-0 z-10">
              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-1.5 h-10 rounded-full ${
                      stage.iconColor || stage.color
                    }`}
                  ></div>
                  <div>
                    <h2 className="font-bold text-base text-gray-900">
                      {stage.title}
                    </h2>
                    <p className="text-[12px] text-gray-500 font-medium">
                      {/* GUNAKAN VARIABEL HASIL HITUNG, BUKAN STATS */}
                      IDR {valueToDisplay.toLocaleString("en-US")} •{" "}
                      {countToDisplay} Leads
                    </p>
                  </div>
                </div>

                {isCompletedStage ? (
                  !hasActiveFilters ? (
                    /* A. GLOBAL FILTER OFF */
                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        variant="brandInverse" // Menggunakan varian brand (Ungu Solid)
                        size="icon" // Penting: Supaya button jadi kotak/bulat presisi untuk icon
                        className="h-5 w-5 rounded-full p-0" // Override ukuran agar tetap kecil (20px) & bulat
                        onClick={() => changeMonth(-1)}
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </Button>
                      <span className="text-[10px] font-bold text-[#5A4FB5] w-15 text-center select-none">
                        {isCurrentMonth
                          ? "This Month"
                          : historyDate.toLocaleDateString("en-US", {
                              month: "short",
                              year: "numeric",
                            })}
                      </span>
                      <Button
                        type="button"
                        variant="brandInverse" // Menggunakan varian brand (Ungu Solid)
                        className="h-5 w-5 rounded-full p-0"
                        onClick={() => changeMonth(1)}
                        disabled={historyDate > new Date()}
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  ) : (
                    /* B. GLOBAL FILTER ON */
                    <div className="px-3 py-1 bg-[#5A4FB5]/10 text-[#5A4FB5] text-[10px] font-bold uppercase tracking-wider rounded-full border border-[#5A4FB5]/20">
                      Filtered
                    </div>
                  )
                ) : (
                  <div
                    className={`p-1.5 rounded-full ${stage.iconColor} text-white`}
                  >
                    <Plus className="w-3 h-3" />
                  </div>
                )}
              </div>
            </div>

            {/* CARDS */}
            <div
              className={`flex-1 flex flex-col space-y-3 pr-1 transition-all duration-200 rounded-lg min-h-[150px] h-full
                ${
                  isDragOver
                    ? "bg-blue-50 ring-2 ring-[#CAA9FF] ring-offset-2 border-blue-200"
                    : "border-transparent"
                }
              `}
            >
              {leadsToDisplay.length > 0 ? (
                leadsToDisplay.map((lead) => (
                  <LeadCard
                    key={lead.id}
                    lead={lead}
                    onArchive={onArchiveLead}
                    isDragDisabled={isCompletedStage}
                  />
                ))
              ) : (
                <div
                  className={`flex flex-col items-center justify-start pt-10 flex-1 min-h-[150px] text-xs border-2 border-dashed rounded-xl transition-all duration-300
                  ${
                    isDragOver
                      ? "border-[#5A4FB5]/50 bg-[#5A4FB5]/10 text-[#5A4FB5] backdrop-blur-sm shadow-[0_0_15px_rgba(90,79,181,0.5)]"
                      : "border-white/40 bg-white/20 backdrop-blur-md text-gray-600 shadow-sm" // Style Kaca "Liquid"
                  }
                `}
                >
                  {isDragOver ? (
                    <>
                      <span className="font-bold text-sm mb-1 animate-pulse">
                        Drop here
                      </span>
                      <span className="text-xs opacity-90">
                        to move to {stage.title}
                      </span>
                    </>
                  ) : (
                    <span className="text-[12px] italic text-gray-600 font-medium px-4 text-center opacity-80">
                      {isCompletedStage && !hasActiveFilters
                        ? `No data in ${historyDate.toLocaleDateString(
                            "en-US",
                            { month: "long" },
                          )}`
                        : "No leads in this stage yet"}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
