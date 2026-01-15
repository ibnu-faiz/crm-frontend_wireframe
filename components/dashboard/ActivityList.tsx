"use client";

import { useState } from "react";
import { useEffect } from "react";
import useSWR from "swr";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  MapPin,
  Loader2,
  Video,
  Phone,
  Mail,
  ReceiptText,
  Clock,
  User,
  ArrowUpRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { fetcher } from "@/lib/fetcher";
import { LeadActivity } from "@/lib/types";
import GlobalActivityTable from "@/components/dashboard/GlobalActivityTable";
import { ListSkeleton } from "@/components/dashboard/DashboardSkeletons";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const tabs = [
  { id: "MEETING", label: "Meeting" },
  { id: "CALL", label: "Call" },
  { id: "EMAIL", label: "E-mail" },
  { id: "INVOICE", label: "Invoice" },
];

// --- HELPERS FORMATTING ---

const isToday = (dateString: string | undefined) => {
  if (!dateString) return false;
  const date = new Date(dateString);
  const today = new Date();
  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
};

const isTomorrow = (dateString: string | undefined) => {
  if (!dateString) return false;
  const date = new Date(dateString);
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return (
    date.getDate() === tomorrow.getDate() &&
    date.getMonth() === tomorrow.getMonth() &&
    date.getFullYear() === tomorrow.getFullYear()
  );
};

const formatTime = (isoString?: string) => {
  if (!isoString) return "";
  return new Date(isoString).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const formatDayDate = (isoString?: string) => {
  if (!isoString) return "";
  return new Date(isoString).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatDueDateInvoice = (isoString?: string) => {
  if (!isoString) return "";
  return new Date(isoString).toLocaleDateString("en-uk", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export default function ActivityList() {
  const [activeTab, setActiveTab] = useState<string>("MEETING");

  const [currentUser, setCurrentUser] = useState<{
    id: string;
    role: string;
  } | null>(null);

  useEffect(() => {
    // 👇 Ganti "user_data" menjadi "user"
    const rawData = localStorage.getItem("user");

    if (rawData) {
      try {
        const parsed = JSON.parse(rawData);
        // Simpan data user ke state
        setCurrentUser(parsed);
      } catch (e) {
        console.error("Gagal parse user data", e);
      }
    }
  }, []);

  const { data: activitiesData, isLoading } = useSWR<LeadActivity[]>(
    `${API_URL}/dashboard/schedule`,
    fetcher
  );

  if (isLoading) {
    // Ini akan me-replace SELURUH komponen dengan Skeleton Card
    // Jadi tampilannya stabil, tidak mengecil/membesar tiba-tiba
    return <ListSkeleton />;
  }

  const activities = activitiesData || [];
  const now = new Date();

  /// --- [LOGIKA FILTER "SATPAM"] ---
  // Filter dulu: Tampilkan HANYA jika Admin ATAU Lead-nya milik Sales ini
  const myActivities = activities.filter((act) => {
    // 1. Cek User Login
    if (!currentUser) return false;

    // 2. [PENTING] CEK STATUS LEAD (ARCHIVED / DRAFT)
    // Ambil data lead yang menempel di aktivitas ini
    const associatedLead = (act as any).lead;

    if (associatedLead) {
      // 1. Cek Archive
      if (associatedLead.isArchived) return false;

      // 2. Cek Status WON / LOST
      const status = associatedLead.status; // Pastikan backend kirim field 'status'
      if (status === "WON" || status === "LOST") return false;
    }

    // 3. LOGIKA ROLE (ADMIN vs SALES)
    if (currentUser.role?.toUpperCase() === "ADMIN") return true;

    if (currentUser.role?.toUpperCase() === "SALES") {
      const assignedUsers = associatedLead?.assignedUsers || [];
      const isAssigned = assignedUsers.some(
        (u: any) => String(u.id) === String(currentUser.id)
      );
      const isCreator = (act.createdBy as any)?.id === currentUser.id;

      return isAssigned || isCreator;
    }

    return false;
  });
  // 1. FILTER UMUM (⚠️ Ubah 'activities' jadi 'myActivities')
  const filteredByType = myActivities.filter((act) => act.type === activeTab);
  // 2. FILTER TODAY
  const todayActivities = filteredByType
    .filter((act) => {
      const timeValue =
        act.scheduledAt ||
        act.meta?.startTime ||
        act.createdAt ||
        act.meta?.dueDate;
      if (!timeValue) return false;

      // --- LOGIKA INVOICE TODAY ---
      if (activeTab === "INVOICE") {
        const status = act.meta?.status?.toUpperCase();
        const dueDate = act.meta?.dueDate;
        return status === "PAID" || status === "OVERDUE" || isToday(dueDate);
      }

      // --- LOGIKA EMAIL ---
      if (
        activeTab === "EMAIL" &&
        act.meta?.status?.toUpperCase() === "DRAFT"
      ) {
        return false;
      }
      if (activeTab === "EMAIL" && act.meta?.status?.toUpperCase() === "SENT") {
        return isToday(timeValue);
      }

      // --- LOGIKA MEETING / CALL ---
      return isToday(timeValue) && new Date(timeValue) > now;
    })
    .sort((a, b) => {
      const dateA = new Date(
        a.scheduledAt || a.meta?.startTime || a.createdAt || 0
      ).getTime();
      const dateB = new Date(
        b.scheduledAt || b.meta?.startTime || b.createdAt || 0
      ).getTime();
      return dateB - dateA;
    });

  // 3. FILTER UPCOMING
  const upcomingActivities = filteredByType
    .filter((act) => {
      if (activeTab === "INVOICE") {
        const status = act.meta?.status?.toUpperCase();
        const dueDate = act.meta?.dueDate;

        // 1. Buang PAID / OVERDUE
        if (status === "PAID" || status === "OVERDUE") return false;

        // 2. Prioritas Cek Tanggal (Berlaku untuk SENT, PENDING, DAN DRAFT)
        if (dueDate) {
          // Jika Hari Ini -> Buang (Masuk Today)
          if (isToday(dueDate)) return false;

          // Jika Masa Lalu -> Buang
          // Jika Masa Depan -> Ambil
          const todayEnd = new Date();
          todayEnd.setHours(23, 59, 59, 999);
          return new Date(dueDate) > todayEnd;
        }

        // 3. Jika DRAFT tapi TIDAK ADA Due Date -> Masukkan ke Upcoming (Backlog)
        if (status === "DRAFT") return true;

        // Sisanya (Sent/Pending tanpa tanggal??) -> False
        return false;
      }

      if (
        activeTab === "EMAIL" &&
        act.meta?.status?.toUpperCase() === "DRAFT"
      ) {
        return true;
      }

      const timeValue = act.scheduledAt || act.meta?.startTime || act.createdAt;
      if (!timeValue) return false;

      const date = new Date(timeValue);
      const todayEnd = new Date();
      todayEnd.setHours(23, 59, 59, 999);

      return date > todayEnd;
    })
    .sort((a, b) => {
      const isADraft = a.meta?.status?.toUpperCase() === "DRAFT";
      const isBDraft = b.meta?.status?.toUpperCase() === "DRAFT";
      if (isADraft && !isBDraft) return -1;
      if (!isADraft && isBDraft) return 1;

      const dateA = new Date(
        a.scheduledAt || a.meta?.startTime || a.createdAt || 0
      ).getTime();
      const dateB = new Date(
        b.scheduledAt || b.meta?.startTime || b.createdAt || 0
      ).getTime();
      return dateA - dateB;
    })
    .slice(0, 5);

  return (
    <Card className="flex flex-col">
      <CardHeader className="justify-center">
        <CardTitle className="text-lg font-bold text-center">
          Upcoming Activities
        </CardTitle>
        <div className="flex gap-2 mt-2 overflow-x-auto scrollbar-hide pb-1">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;

            return (
              <Button
                key={tab.id}
                // Gunakan size="sm" agar tidak terlalu besar
                size="sm"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "rounded-full whitespace-nowrap px-4 h-8 text-xs font-medium transition-all",
                  isActive
                    ? "bg-[#5A4FB5] text-white hover:bg-[#483D9B] shadow-md" // Active: Brand Solid
                    : "bg-gray-100 text-gray-500 hover:bg-gray-200 hover:text-gray-900 border-transparent" // Inactive
                )}
              >
                {tab.label}
              </Button>
            );
          })}
        </div>
      </CardHeader>

      <CardContent className="justify-center mb-5">
        {/* === TODAY ACTIVITIES SECTION (DIPISAH BERDASARKAN TIPE) === */}
        <div className="mb-5">
          <h3 className="font-semibold text-m text-black mb-3 flex items-center gap-2">
            Today Activities
          </h3>

          {todayActivities.length > 0 ? (
            <div className="space-y-4">
              {todayActivities.map((activity) => {
                const leadId = activity.leadId || (activity as any).lead?.id;
                const title = activity.title || activity.content;
                const picName = activity.createdBy?.name || "System";

                // --- A. TAMPILAN INVOICE (TODAY) ---
                if (activeTab === "INVOICE") {
                  // ... (variabel lain tetap sama)
                  const invoiceNo =
                    activity.title ||
                    activity.content ||
                    activity.meta?.invoiceNo ||
                    "(No Number)";
                  const rawAmount =
                    activity.meta?.totalAmount || activity.meta?.amount || 0;
                  const amount = Number(rawAmount);
                  const status = activity.meta?.status || "Pending";
                  const dueDate = activity.meta?.dueDate;

                  const isPaid = status.toUpperCase() === "PAID";
                  // Cek tanggal update terakhir (atau created)
                  const lastInteraction = new Date(
                    activity.updatedAt || activity.createdAt
                  );
                  const today = new Date();
                  const isUpdatedToday =
                    lastInteraction.getDate() === today.getDate() &&
                    lastInteraction.getMonth() === today.getMonth() &&
                    lastInteraction.getFullYear() === today.getFullYear();

                  if (isPaid && !isUpdatedToday) {
                    return null; // <--- Ini akan menghapus item ini dari tampilan
                  }

                  // Logika Nama Perusahaan
                  const rawBilledTo = activity.meta?.billedTo || "";
                  const billedToName = rawBilledTo.split("\n")[0];
                  const companyName =
                    activity.meta?.companyName || billedToName || "Client Name";

                  // LOGIKA TANGGAL PINTAR (TODAY / DATE)

                  const isDueToday = isToday(dueDate);
                  const dateText = isDueToday
                    ? "Today"
                    : dueDate
                    ? formatDueDateInvoice(dueDate)
                    : "-";

                  return (
                    <div
                      key={activity.id}
                      // UBAH CONTAINER STYLE: White Background + Brand Border
                      className="bg-[#5A4FB5]/5 backdrop-blur-sm rounded-lg p-4 shadow-sm border border-[#5A4FB5]/20 border-l-4 border-l-[#5A4FB5] mb-3"
                    >
                      {/* 1. Header: No Invoice & Status */}
                      <div className="flex justify-between items-start mb-1">
                        <h4 className="font-bold text-base truncate pr-2 text-gray-900">
                          {invoiceNo}
                        </h4>
                        <Badge
                          className={`text-[10px] h-5 uppercase px-1.5 font-bold ${
                            status.toUpperCase() === "PAID"
                              ? "bg-green-100 text-green-700 border-green-200" // Green Light
                              : status.toUpperCase() === "OVERDUE"
                              ? "bg-red-100 text-red-700 border-red-200" // Red Light
                              : "bg-blue-100 text-blue-700 border-blue-200" // Blue Light
                          }`}
                        >
                          {status}
                        </Badge>
                      </div>

                      {/* 2. Middle: Harga & Tanggal */}
                      <div className="flex justify-between items-end mb-3">
                        {/* Harga (Kiri) - Ubah text-white jadi text-gray-900 */}
                        <div className="text-xs font-bold text-gray-900">
                          Rp {amount.toLocaleString("id-ID")}
                        </div>

                        {/* Tanggal Due Date (Kanan) */}
                        <div
                          className={`text-xs font-medium ${
                            status.toUpperCase() === "OVERDUE"
                              ? "text-red-600"
                              : isDueToday
                              ? "text-orange-600" // Warna warning lebih gelap dikit di bg putih
                              : "text-gray-600" // Abu sedang
                          }`}
                        >
                          Due {dateText}
                        </div>
                      </div>

                      {/* 3. Garis Pemisah - Ubah border-gray-700 jadi border-gray-100 */}
                      <div className="border-t border-gray-100 my-2"></div>

                      {/* 4. Footer: Company & Button */}
                      <div className="flex items-center justify-between pt-1">
                        {/* Company Name */}
                        <div className="flex items-center gap-1.5 text-xs text-gray-600 font-medium truncate pr-2 max-w-[60%]">
                          <ReceiptText className="w-3 h-3 text-gray-400 flex-shrink-0" />
                          <span
                            className="truncate font-semibold"
                            title={companyName}
                          >
                            {companyName}
                          </span>
                        </div>

                        {/* Tombol View Detail - Ubah style button agar kontras di bg putih */}
                        {leadId && (
                          <Link
                            href={`/leads/${leadId}?tab=invoice&highlight=${activity.id}`}
                          >
                            <Button
                              variant="outline"
                              size="sm"
                              // Button Putih/Abu muda dengan text gelap
                              className="h-6 text-[10px] text-gray-600 bg-[#CAA9FF]/10 backdrop-blur-sm border border-[#CAA9FF]/20 shadow-sm px-2 py-1 rounded-full"
                            >
                              View Detail{" "}
                              <ArrowUpRight className="w-3 h-3 ml-1 text-gray-400" />
                            </Button>
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                }
                // --- B. TAMPILAN EMAIL (TODAY) ---
                if (activeTab === "EMAIL") {
                  const recipientEmail =
                    activity.meta?.to || activity.meta?.recipientEmail || "-";
                  const sentTime = activity.createdAt || activity.scheduledAt;

                  return (
                    // Tambahkan border-l-4 border-blue-500 disini
                    <div
                      key={activity.id}
                      // --- GLASS STYLE CONTAINER ---
                      className="bg-[#5A4FB5]/5 backdrop-blur-sm rounded-lg p-4 shadow-sm border border-[#5A4FB5]/20 border-l-4 border-l-[#5A4FB5] mb-3"
                    >
                      {/* 1. Header: Judul & Badge Sent */}
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-bold text-base truncate pr-2 text-gray-900">
                          {title}
                        </h4>
                        <Badge className="bg-green-100 text-green-700 border border-green-200 text-[10px] h-5 uppercase px-1.5 font-bold shadow-none">
                          SENT
                        </Badge>
                      </div>

                      {/* 2. Detail Waktu & Recipient */}
                      <div className="flex flex-col gap-1 text-xs text-gray-600 mb-3">
                        {/* Waktu Kirim */}
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3 h-3 text-gray-600" />
                          <span>
                            Sent at{" "}
                            <span className="text-gray-900 font-semibold">
                              {formatTime(sentTime)}
                            </span>
                          </span>
                        </div>

                        {/* Email Penerima */}
                        <div className="flex items-center gap-1.5 text-blue-600">
                          <Mail className="w-3 h-3" />
                          <span className="truncate font-medium">
                            To: {recipientEmail}
                          </span>
                        </div>
                      </div>

                      {/* 3. Garis Pemisah (Ungu Halus) */}
                      <div className="border-t border-[#5A4FB5]/10 my-2"></div>

                      {/* 4. Footer: From & Button */}
                      <div className="flex items-center justify-between pt-1">
                        <div className="flex items-center gap-1.5 text-xs text-gray-400 font-medium">
                          <User className="w-3 h-3" />{" "}
                          <span>
                            From:{" "}
                            <span className="text-gray-600 font-semibold">
                              {picName}
                            </span>
                          </span>
                        </div>

                        {leadId && (
                          <Link
                            href={`/leads/${leadId}?tab=email&highlight=${activity.id}`}
                          >
                            <Button
                              variant="ghost"
                              size="sm"
                              // Button Milky Glass Style
                              className="h-6 text-[10px] text-gray-600 bg-[#CAA9FF]/10 backdrop-blur-sm border border-[#CAA9FF]/20 shadow-sm px-2 py-1 rounded-full"
                            >
                              View Detail{" "}
                              <ArrowUpRight className="w-3 h-3 ml-1 text-gray-400" />
                            </Button>
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                }

                // --- C. TAMPILAN MEETING (TODAY) ---
                if (activeTab === "MEETING") {
                  const startTime =
                    activity.scheduledAt || activity.meta?.startTime;
                  const endTime = activity.meta?.endTime;
                  const location =
                    activity.location || activity.meta?.location || "Online";
                  const timeDisplay = endTime
                    ? `${formatTime(startTime)} - ${formatTime(endTime)}`
                    : formatTime(startTime);

                  return (
                    <div
                      key={activity.id}
                      // --- GLASS STYLE CONTAINER (Sama seperti Invoice) ---
                      className="bg-[#5A4FB5]/5 backdrop-blur-sm rounded-lg p-4 shadow-sm border border-[#5A4FB5]/20 border-l-4 border-l-[#5A4FB5] mb-3"
                    >
                      {/* 1. Judul */}
                      <h4 className="font-bold text-base mb-2 truncate text-gray-900">
                        {title}
                      </h4>

                      {/* 2. Baris Waktu & Lokasi (Kecil) */}
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-600 mb-3 justify-between">
                        {/* Tulisan Today at ... */}
                        <span>
                          Today at{" "}
                          <span className="text-gray-900 font-semibold">
                            {timeDisplay}
                          </span>
                        </span>

                        {/* Lokasi di kanannya */}
                        <div className="flex items-center gap-1 text-gray-600">
                          {location.toLowerCase() === "online" ? (
                            <Video className="w-3 h-3 text-blue-500" />
                          ) : (
                            <MapPin className="w-3 h-3 text-red-500" />
                          )}
                          <span className="font-medium">{location}</span>
                        </div>
                      </div>

                      {/* 3. Garis Pemisah (Ungu halus) */}
                      <div className="border-t border-[#5A4FB5]/10 my-2"></div>

                      {/* 4. PIC & Tombol View Detail */}
                      <div className="flex items-center justify-between pt-1">
                        <div className="flex items-center gap-1.5 text-xs text-gray-400 font-medium">
                          <User className="w-3 h-3 flex-shrink-0" />
                          <span>
                            PIC:{" "}
                            <span className="text-gray-600 font-semibold">
                              {picName}
                            </span>
                          </span>
                        </div>

                        {leadId && (
                          <Link
                            href={`/leads/${leadId}?tab=meeting&highlight=${activity.id}`}
                          >
                            <Button
                              variant="ghost"
                              size="sm"
                              // Button Glass Style
                              className="h-6 text-[10px] text-gray-600 bg-[#CAA9FF]/10 backdrop-blur-sm border border-[#CAA9FF]/20 shadow-sm px-2 py-1 rounded-full"
                            >
                              View Detail{" "}
                              <ArrowUpRight className="w-3 h-3 ml-1 text-gray-400" />
                            </Button>
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                }

                // --- D. DEFAULT / CALL (TODAY) ---
                const contactName = activity.meta?.contactName || "Contact";
                const duration = activity.meta?.duration || "-";
                const callTime =
                  activity.scheduledAt || activity.meta?.startTime;

                return (
                  <div
                    key={activity.id}
                    // --- GLASS STYLE CONTAINER ---
                    className="bg-[#5A4FB5]/5 backdrop-blur-sm rounded-lg p-4 shadow-sm border border-[#5A4FB5]/20 border-l-4 border-l-[#5A4FB5] mb-3"
                  >
                    {/* 1. Judul */}
                    <h4 className="font-bold text-base mb-2 truncate text-gray-900">
                      {title}
                    </h4>

                    {/* 2. Baris Waktu & Durasi */}
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-600 mb-3 justify-between">
                      {/* Tulisan Today at ... */}
                      <span>
                        Today at{" "}
                        <span className="text-gray-900 font-semibold">
                          {formatTime(callTime)}
                        </span>
                      </span>

                      {/* Duration di kanannya (Style Badge Putih) */}
                      <div className="flex items-center gap-1 text-gray-600">
                        <Clock className="w-3 h-3 text-green-600" />
                        <span className="font-medium">{duration}</span>
                      </div>
                    </div>

                    {/* 3. Garis Pemisah (Ungu Halus) */}
                    <div className="border-t border-[#5A4FB5]/10 my-2"></div>

                    {/* 4. Contact & Tombol View Detail */}
                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-1.5 text-xs text-gray-400 font-medium">
                        <Phone className="w-3 h-3 flex-shrink-0" />
                        <span>
                          Contact:{" "}
                          <span className="text-gray-600 font-semibold">
                            {contactName}
                          </span>
                        </span>
                      </div>

                      {leadId && (
                        <Link
                          href={`/leads/${leadId}?tab=call&highlight=${activity.id}`}
                        >
                          <Button
                            variant="ghost"
                            size="sm"
                            // Button Milky Glass Style
                            className="h-6 text-[10px] text-gray-600 bg-[#CAA9FF]/10 backdrop-blur-sm border border-[#CAA9FF]/20 shadow-sm px-2 py-1 rounded-full"
                          >
                            View Detail{" "}
                            <ArrowUpRight className="w-3 h-3 ml-1 text-gray-400" />
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-sm text-gray-500 italic py-2 border-l-2 border-gray-200 pl-3">
              No {activeTab.toLowerCase()} activities for today.
            </div>
          )}
        </div>

        {/* === UPCOMING ACTIVITIES SECTION (DIPISAH BERDASARKAN TIPE) === */}
        <div>
          <h3 className="font-semibold text-m text-gray-900 mb-3">Upcoming</h3>

          {upcomingActivities.length > 0 ? (
            <div className="space-y-4">
              {upcomingActivities.map((activity) => {
                const leadId = activity.leadId || (activity as any).lead?.id;
                const title = activity.title || activity.content;

                // --- A. TAMPILAN INVOICE (UPCOMING) ---
                if (activeTab === "INVOICE") {
                  const invoiceNo =
                    activity.title ||
                    activity.content ||
                    activity.meta?.invoiceNo ||
                    "(No Number)";
                  const rawAmount =
                    activity.meta?.totalAmount || activity.meta?.amount || 0;
                  const amount = Number(rawAmount);
                  const status = activity.meta?.status || "Pending";
                  const isDraft = status.toUpperCase() === "DRAFT";
                  const dueDate = activity.meta?.dueDate || activity.createdAt;

                  // Logika Nama Client
                  const rawBilledTo = activity.meta?.billedTo || "";
                  const billedToName = rawBilledTo.split("\n")[0];
                  const clientName =
                    activity.meta?.companyName || billedToName || "Client";

                  // Logika Tanggal
                  const isTmr = isTomorrow(dueDate);
                  const dateText = isTmr
                    ? "Tomorrow"
                    : formatDueDateInvoice(dueDate);

                  return (
                    <div
                      key={activity.id}
                      className="flex items-start gap-3 group"
                    >
                      <Avatar className="w-10 h-10 flex-shrink-0 bg-gray-100 border border-gray-200 mt-1">
                        <AvatarFallback className="text-gray-500 bg-transparent">
                          <ReceiptText className="w-5 h-5" />
                        </AvatarFallback>
                      </Avatar>

                      {/* Container Utama: Flex Row untuk membagi Kiri & Kanan */}
                      <div className="flex-1 min-w-0 flex justify-between items-start">
                        {/* BAGIAN KIRI (Info Utama) */}
                        <div className="min-w-0 flex-1 pr-3">
                          {/* 1. Nomor Invoice */}
                          {leadId ? (
                            <Link
                              href={`/leads/${leadId}?tab=invoice&highlight=${activity.id}`}
                            >
                              <h4 className="font-semibold text-sm text-gray-900 truncate hover:text-blue-600 cursor-pointer">
                                {invoiceNo}
                              </h4>
                            </Link>
                          ) : (
                            <h4 className="font-semibold text-sm text-gray-900 truncate">
                              {invoiceNo}
                            </h4>
                          )}

                          {/* 2. Nama Client & Due Date */}
                          <div className="mt-1 text-xs text-gray-500 truncate">
                            <span className="text-gray-700 font-medium truncate">
                              {clientName}
                            </span>
                            <span className="mx-1.5 text-gray-300">|</span>
                            <span
                              className={
                                isTmr ? "text-orange-600 font-medium" : ""
                              }
                            >
                              Due {dateText}
                            </span>
                          </div>
                        </div>

                        {/* BAGIAN KANAN (Status & Harga) */}
                        <div className="flex flex-col items-end gap-1">
                          {/* 1. Status (Atas) */}
                          <Badge
                            variant="outline"
                            className={`text-[9px] h-4 uppercase ${
                              isDraft
                                ? "bg-gray-50 text-gray-600 border-gray-200"
                                : "bg-blue-50 text-blue-700 border-blue-200"
                            }`}
                          >
                            {status}
                          </Badge>

                          {/* 2. Harga (Bawah) */}
                          <div className="text-xs font-bold text-gray-900">
                            Rp {amount.toLocaleString("id-ID")}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                }

                // --- B. TAMPILAN EMAIL (UPCOMING) ---
                if (activeTab === "EMAIL") {
                  const isDraft =
                    activity.meta?.status?.toUpperCase() === "DRAFT";
                  const recipient = activity.meta?.to || "Recipient";
                  return (
                    <div
                      key={activity.id}
                      className="flex items-start gap-3 group"
                    >
                      <Avatar className="w-10 h-10 flex-shrink-0 bg-gray-100 border border-gray-200 mt-1">
                        <AvatarFallback className="text-gray-500 bg-transparent">
                          <Mail className="w-5 h-5" />
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            {leadId ? (
                              <Link
                                href={`/leads/${leadId}?tab=email&highlight=${activity.id}`}
                              >
                                <h4 className="font-semibold text-sm text-gray-900 truncate hover:text-blue-600 cursor-pointer">
                                  {title}
                                </h4>
                              </Link>
                            ) : (
                              <h4 className="font-semibold text-sm text-gray-900 truncate">
                                {title}
                              </h4>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center justify-between mt-1">
                          <p className="text-xs text-gray-400 truncate flex-1 pr-4">
                            To: {recipient} - Not sent yet
                          </p>
                          {isDraft && (
                            <Badge
                              variant="outline"
                              className="text-[9px] h-4 uppercase bg-yellow-50 text-yellow-700 border-yellow-200"
                            >
                              DRAFT
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                }

                // --- C. TAMPILAN MEETING (UPCOMING) ---
                if (activeTab === "MEETING") {
                  const startTime =
                    activity.scheduledAt || activity.meta?.startTime;
                  const endTime = activity.meta?.endTime;
                  const location =
                    activity.location || activity.meta?.location || "Online";
                  const isTmr = isTomorrow(startTime);
                  const datePart = isTmr
                    ? "tomorrow"
                    : `on ${formatDayDate(startTime)}`;
                  const timeRange = endTime
                    ? `${formatTime(startTime)} - ${formatTime(endTime)}`
                    : formatTime(startTime);

                  return (
                    <div
                      key={activity.id}
                      className="flex items-start gap-3 group"
                    >
                      <Avatar className="w-10 h-10 flex-shrink-0 bg-gray-100 border border-gray-200 mt-1">
                        <AvatarFallback className="text-gray-500 bg-transparent">
                          <Video className="w-5 h-5" />
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            {leadId ? (
                              <Link
                                href={`/leads/${leadId}?tab=meeting&highlight=${activity.id}`}
                              >
                                <h4 className="font-semibold text-sm text-gray-900 truncate hover:text-blue-600 cursor-pointer">
                                  {title}
                                </h4>
                              </Link>
                            ) : (
                              <h4 className="font-semibold text-sm text-gray-900 truncate">
                                {title}
                              </h4>
                            )}
                          </div>
                          <div className="text-[10px] sm:text-xs text-gray-500 font-medium whitespace-nowrap bg-gray-50 px-2 py-1 rounded flex-shrink-0">
                            {timeRange}
                          </div>
                        </div>
                        <div className="mt-1">
                          <p className="text-xs text-gray-400 break-words leading-tight">
                            Meeting at {location} {datePart}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                }

                // --- D. DEFAULT / CALL (UPCOMING) ---
                const startTime =
                  activity.scheduledAt || activity.meta?.startTime;
                const contactName = activity.meta?.contactName || "Contact";

                // Logika Tanggal: Cek apakah besok atau hari lain
                const isTmr = isTomorrow(startTime);
                const datePart = isTmr
                  ? "tomorrow"
                  : `on ${formatDayDate(startTime)}`;

                return (
                  <div
                    key={activity.id}
                    className="flex items-start gap-3 group"
                  >
                    <Avatar className="w-10 h-10 flex-shrink-0 bg-gray-100 border border-gray-200 mt-1">
                      <AvatarFallback className="text-gray-500 bg-transparent">
                        <Phone className="w-5 h-5" />
                      </AvatarFallback>
                    </Avatar>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          {leadId ? (
                            <Link
                              href={`/leads/${leadId}?tab=call&highlight=${activity.id}`}
                            >
                              <h4 className="font-semibold text-sm text-gray-900 truncate hover:text-blue-600 cursor-pointer">
                                {title}
                              </h4>
                            </Link>
                          ) : (
                            <h4 className="font-semibold text-sm text-gray-900 truncate">
                              {title}
                            </h4>
                          )}
                        </div>
                        <div className="text-[10px] sm:text-xs text-gray-500 font-medium whitespace-nowrap bg-gray-50 px-2 py-1 rounded flex-shrink-0">
                          {formatTime(startTime)}
                        </div>
                      </div>

                      <div className="mt-1">
                        <p className="text-xs text-gray-400 break-words leading-tight">
                          There is a call to {contactName} {datePart}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-sm text-gray-500 italic py-4 text-center bg-gray-50 rounded-md border border-dashed">
              No upcoming {activeTab.toLowerCase()} activities found.
            </div>
          )}
        </div>
      </CardContent>

      <div className="w-auto ml-6 mr-6 mt-auto">
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="brandInverse" className="w-full text-xs">
              View All Activities
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-4xl max-h-[85vh] flex flex-col">
            <DialogHeader>
              <DialogTitle>Global Activity History</DialogTitle>
            </DialogHeader>
            <div className="flex-1 overflow-y-auto pr-1 mt-4">
              <GlobalActivityTable
                activities={activities}
                loading={isLoading}
              />
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </Card>
  );
}
