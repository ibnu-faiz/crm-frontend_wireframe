"use client";

import { useState, useEffect } from "react";
import { Switch } from "@/components/ui/switch";
import {
  DocumentCurrencyDollarIcon,
  BriefcaseIcon,
  DocumentDuplicateIcon,
} from "@heroicons/react/24/outline";

import { toast } from "sonner";
import useSWR from "swr";

// 1. Pastikan API_URL terbaca (Cek .env Anda)
const API_URL = process.env.NEXT_PUBLIC_API_URL;

// Interface Data User
interface UserData {
  role: "ADMIN" | "SALES";
  notifyLeadAssign: boolean;
  notifyLeadUpdate: boolean;
  notifyInvoice: boolean;
  notifyActivity: boolean;
  notifyNewLead: boolean;
  notifyDealStatus: boolean;
}

export default function NotificationTabContent() {
  // 2. Fetcher Khusus dengan Token (Agar tidak ditolak Backend)
  const fetcherWithToken = async (url: string) => {
    const token = sessionStorage.getItem("token"); // Ambil token

    // console.log("🚀 [DEBUG] Fetching:", url);

    const res = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`, // PENTING: Lampirkan Token
      },
    });

    if (!res.ok) {
      console.error("❌ [DEBUG] Error Status:", res.status);
      throw new Error("Failed to fetch profile data");
    }

    return res.json();
  };

  // 3. Panggil useSWR dengan URL lengkap & Fetcher khusus
  const {
    data: user,
    error,
    isLoading,
    mutate,
  } = useSWR<UserData>(`${API_URL}/profile`, fetcherWithToken);

  // State Lokal untuk Switch
  const [prefs, setPrefs] = useState({
    notifyLeadAssign: true,
    notifyLeadUpdate: true,
    notifyInvoice: true,
    notifyActivity: true,
    notifyNewLead: true,
    notifyDealStatus: true,
  });

  // Sinkronisasi Data Backend ke UI
  useEffect(() => {
    if (user) {
      setPrefs({
        notifyLeadAssign: user.notifyLeadAssign ?? true,
        notifyLeadUpdate: user.notifyLeadUpdate ?? true,
        notifyInvoice: user.notifyInvoice ?? true,
        notifyActivity: user.notifyActivity ?? true,
        notifyNewLead: user.notifyNewLead ?? true,
        notifyDealStatus: user.notifyDealStatus ?? true,
      });
    }
  }, [user]);

  // Handle Perubahan Switch
  const handleToggle = async (key: keyof typeof prefs, value: boolean) => {
    setPrefs((prev) => ({ ...prev, [key]: value })); // Optimistic Update

    try {
      const token = sessionStorage.getItem("token");
      const res = await fetch(`${API_URL}/profile/notifications`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ [key]: value }),
      });

      if (!res.ok) throw new Error("Failed update");

      mutate(); // Refresh data background
      toast.success(
        <span className="text-sm text-gray-600">
          <span className="font-bold text-gray-950">Notification : </span>
          <span className="font-normal">Settings saved successfully.</span>
        </span>,
      );
    } catch (err) {
      toast.error(
        <span className="text-sm text-gray-600">
          <span className="font-bold text-gray-950">Notification : </span>
          <span className="font-normal">Failed to save settings.</span>
        </span>,
      );
      setPrefs((prev) => ({ ...prev, [key]: !value })); // Rollback
    }
  };

  // 4. Handling Status Loading & Error (Agar tidak blank/stuck)
  if (isLoading) {
    return (
      <div className="max-w-3xl space-y-8 animate-in fade-in duration-500">
        <div className="mb-8 space-y-2">
          {/* Judul Skeleton */}
          <div className="h-6 w-48 bg-gray-200 rounded animate-pulse" />
          <div className="h-4 w-72 bg-gray-100 rounded animate-pulse" />
        </div>

        {/* Group 1 Skeleton */}
        <div className="space-y-4">
          <div className="h-5 w-32 bg-gray-200 rounded animate-pulse mb-4" />
          <div className="space-y-4 bg-white border border-gray-100 rounded-lg p-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0"
              >
                <div className="space-y-2">
                  <div className="h-4 w-24 bg-gray-200 rounded animate-pulse" />
                  <div className="h-3 w-48 bg-gray-100 rounded animate-pulse" />
                </div>
                <div className="h-6 w-11 bg-gray-200 rounded-full animate-pulse" />
              </div>
            ))}
          </div>
        </div>

        {/* Group 2 Skeleton */}
        <div className="space-y-4">
          <div className="h-5 w-32 bg-gray-200 rounded animate-pulse mb-4" />
          <div className="bg-gray-50 border border-gray-100 rounded-lg p-4 h-20 animate-pulse" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center bg-red-50 border border-red-100 rounded-lg">
        <p className="text-red-600 font-medium">Failed to load profile data.</p>
        <p className="text-sm text-red-500 mt-1">
          Please ensure Backend is running on port 5000 & you are logged in.
        </p>
      </div>
    );
  }

  if (!user) return null; // Safety check

  const isSales = user.role === "SALES";
  const isAdmin = user.role === "ADMIN";

  return (
    <div className="max-w-3xl animate-in fade-in duration-500">
      <div className="mb-8">
        <h3 className="text-lg font-bold text-gray-900">
          Notification Preferences
        </h3>
        <p className="text-sm text-gray-500">
          Manage which notifications you want to receive.
        </p>
      </div>

      <div className="space-y-8">
        {/* GROUP 1: LEADS & WORKFLOW */}
        <div>
          <h4 className="font-semibold mb-4 text-gray-900 flex items-center gap-2">
            <BriefcaseIcon className="w-4 h-4 stroke-[2px] text-[#5A4FB5]" />{" "}
            Leads & Workflow
          </h4>
          <div className="space-y-4 bg-white border border-gray-100 rounded-lg p-4">
            {/* Sales Only */}
            {isSales && (
              <div className="flex items-center justify-between py-2">
                <div>
                  <p className="font-medium text-sm text-gray-900">
                    New Assignment
                  </p>
                  <p className="text-xs text-gray-500">
                    When Admin assigns a new lead to you.
                  </p>
                </div>
                <Switch
                  variant="brand"
                  checked={prefs.notifyLeadAssign}
                  onCheckedChange={(v) => handleToggle("notifyLeadAssign", v)}
                />
              </div>
            )}

            {/* Admin Only */}
            {isAdmin && (
              <div className="flex items-center justify-between py-2">
                <div>
                  <p className="font-medium text-sm text-gray-900">
                    Unassigned Leads
                  </p>
                  <p className="text-xs text-gray-500">
                    When a new lead arrives without an assigned Sales person.
                  </p>
                </div>
                <Switch
                  variant="brand"
                  checked={prefs.notifyNewLead}
                  onCheckedChange={(v) => handleToggle("notifyNewLead", v)}
                />
              </div>
            )}

            <div className="flex items-center justify-between py-2 border-t border-gray-50 pt-4">
              <div>
                <p className="font-medium text-sm text-gray-900">
                  {isSales ? "Status Updates" : "Deal Alerts"}
                </p>
                <p className="text-xs text-gray-500">
                  {isSales
                    ? "When Admin updates your lead's status."
                    : "When Sales marks a lead as WON or LOST."}
                </p>
              </div>
              <Switch
                variant="brand"
                checked={
                  isSales ? prefs.notifyLeadUpdate : prefs.notifyDealStatus
                }
                onCheckedChange={(v) =>
                  handleToggle(
                    isSales ? "notifyLeadUpdate" : "notifyDealStatus",
                    v,
                  )
                }
              />
            </div>
          </div>
        </div>

        {/* GROUP 2: FINANCE */}
        <div>
          <h4 className="font-semibold mb-4 text-gray-900 flex items-center gap-2">
            <DocumentCurrencyDollarIcon className="w-4 h-4 stroke-[2px] text-[#5A4FB5]" />{" "}
            Finance
          </h4>
          <div className="space-y-4 bg-white border border-gray-100 rounded-lg p-4">
            <div className="flex items-center justify-between py-2">
              <div>
                <p className="font-medium text-sm text-gray-900">Invoices</p>
                <p className="text-xs text-gray-500">
                  Updates on payments and new invoices.
                </p>
              </div>
              <Switch
                checked={prefs.notifyInvoice}
                onCheckedChange={(v) => handleToggle("notifyInvoice", v)}
                variant="brand"
              />
            </div>
          </div>
        </div>

        {/* GROUP 3: PRODUCTIVITY (Sales Only) */}
        {isSales && (
          <div>
            <h4 className="font-semibold mb-4 text-gray-900 flex items-center gap-2">
              <DocumentDuplicateIcon className="w-4 h-4 stroke-[2px] text-[#5A4FB5]" />{" "}
              Productivity
            </h4>
            <div className="space-y-4 bg-white border border-gray-100 rounded-lg p-4">
              <div className="flex items-center justify-between py-2">
                <div>
                  <p className="font-medium text-sm text-gray-900">
                    Activity Reminders
                  </p>
                  <p className="text-xs text-gray-500">
                    Get notified about newly scheduled meetings/calls.
                  </p>
                </div>
                <Switch
                  checked={prefs.notifyActivity}
                  onCheckedChange={(v) => handleToggle("notifyActivity", v)}
                  variant="brand"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
