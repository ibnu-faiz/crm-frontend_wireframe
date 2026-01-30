"use client";

import { useState, useEffect } from "react";
import useSWR from "swr";
import { toast } from "sonner";
import { Save, Loader2, Edit2 } from "lucide-react";
import {
  DocumentCurrencyDollarIcon,
  PercentBadgeIcon,
  CheckBadgeIcon,
} from "@heroicons/react/24/solid";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { fetcher } from "@/lib/fetcher";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function SettingsPage() {
  const [isSaving, setIsSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [isAdmin, setIsAdmin] = useState(false);

  const [config, setConfig] = useState({
    companyName: "",
    companyAddress: "",
    companyEmail: "",
    defaultTax: 10,
  });

  useEffect(() => {
      document.title = "Settings | CRM CMLABS";
    }, []);

  useEffect(() => {
    
    let role = sessionStorage.getItem("role");

    if (!role) {
      const userString = sessionStorage.getItem("user"); 
      if (userString) {
        try {
          const userObj = JSON.parse(userString);
          role = userObj.role; 
        } catch (error) {
          console.error("Gagal parsing user data:", error);
        }
      }
    }

    if (role && role.toUpperCase() === "ADMIN") {
      setIsAdmin(true);
    } else {
      setIsAdmin(false);
    }
  }, []);

  // 1. FETCH DATA
  const { data, mutate, isLoading } = useSWR(
    `${API_URL}/settings/invoice`,
    fetcher,
    {
      onSuccess: (data) => {
        if (data) {
          setConfig({
            companyName: data.companyName || "",
            companyAddress: data.companyAddress || "",
            companyEmail: data.companyEmail || "",
            defaultTax: data.defaultTax || 0,
          });
        }
      },
      revalidateOnFocus: false,
    },
  );

  const handleChange = (field: string, value: any) => {
    setConfig((prev) => ({ ...prev, [field]: value }));
  };

  const handleEditClick = () => {
    // Jika bukan Admin, munculkan Toast Error
    if (!isAdmin) {
      toast.error(
        <span className="text-sm text-gray-600">
          <span className="font-bold text-gray-950"> Notification : </span>
          <span className="font-normal">Access Denied. You don't have permission to edit settings.</span>
        </span>
      );
      return; // Stop, jangan masuk mode edit
    }

    // Jika Admin, lanjut edit
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    mutate();
  };

  const handleSave = async () => {
    setIsSaving(true);
    const token = sessionStorage.getItem("token");

    try {
      const res = await fetch(`${API_URL}/settings/invoice`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(config),
      });

      if (!res.ok) throw new Error("Failed to save settings");

      toast.success(
        <span className="text-sm text-gray-600">
          <span className="font-bold text-gray-950">Notification : </span>
          <span className="font-normal">Settings saved successfully.</span>
        </span>
      );
      mutate();
      setIsEditing(false);
    } catch (error) {
      console.error(error);
      toast.error(
        <span className="text-sm text-gray-600">
          <span className="font-bold text-gray-950">Notification : </span>
          <span className="font-normal">Failed to save settings.</span>
        </span>
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading && !data) {
    return (
      <div className="flex h-[50vh] w-full items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="p-6 w-full mx-auto pb-20 min-h-screen">
      {/* HEADER HALAMAN */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-sm text-gray-500">
          Manage your general application preferences.
        </p>
      </div>

      <div className="w-full">
        {/* SINGLE CARD CONTAINER (FULL WIDTH) */}
        <Card className="border-gray-200 shadow-sm bg-white w-full">
          {/* HEADER CARD */}
          <CardHeader className="border-b border-gray-100 pb-5">
            <div className="flex items-start justify-between">
              {/* WRAPPER KIRI: Icon + Teks */}
              <div className="flex items-start gap-4">
                {/* 1. ICON CONTAINER (Ungu) */}
                <div className="p-3 bg-[#5A4FB5]/10 rounded-xl shrink-0 flex items-center justify-center">
                  <DocumentCurrencyDollarIcon className="w-8 h-8 text-[#5A4FB5]" />
                </div>

                {/* 2. TEKS (Judul & Deskripsi menumpuk di kanan icon) */}
                <div className="space-y-1">
                  <CardTitle className="text-xl font-bold text-gray-900">
                    Invoice Settings
                  </CardTitle>
                  <CardDescription className="text-sm text-gray-500">
                    Manage company details and default billing settings.
                  </CardDescription>
                </div>
              </div>

              {/* WRAPPER KANAN: Tombol Action (Edit/Save) */}
              <div className="flex-shrink-0">
                {!isEditing ? (
                  <Button
                    onClick={handleEditClick}
                    variant="brandInverse"
                    size="sm"
                    className="gap-2"
                  >
                    <Edit2 className="w-3.5 h-3.5" /> Edit
                  </Button>
                ) : (
                  <div className="flex gap-2">
                    <Button
                      onClick={handleCancel}
                      variant="brandInverse"
                      size="sm"
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={handleSave}
                      disabled={isSaving}
                      size="sm"
                      variant="brand"
                    >
                      {isSaving ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Save className="w-3.5 h-3.5 mr-2" />
                      )}
                      Save Changes
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </CardHeader>

          {/* CONTENT CARD */}
          <CardContent className="p-0">
            {/* Grid 2 Kolom 
               Hapus efek visual (opacity/blur) agar selalu terlihat jelas 
            */}
            <div
              className={`grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-gray-100 ${!isEditing ? "pointer-events-none" : ""}`}
            >
              {/* KOLOM KIRI: IDENTITY */}
              <div className="p-6 lg:p-8 space-y-6">
                <div className="flex items-center gap-2 mb-3">
                  <div className="p-2 bg-[#5A4FB5]/10 rounded-md text-[#5A4FB5]">
                    <CheckBadgeIcon className="w-5 h-5" />
                  </div>
                  <h4 className="text-sm font-bold text-gray-900 tracking-wide">
                    Company Identity
                  </h4>
                </div>

                <div className="grid gap-5">
                  <div className="grid gap-2">
                    <Label className="text-gray-700">Company Name</Label>
                    <Input
                      placeholder="e.g. PT CMLabs Indonesia"
                      value={config.companyName}
                      onChange={(e) =>
                        handleChange("companyName", e.target.value)
                      }
                      className="max-w-md"
                      readOnly={!isEditing} // Kunci input jika tidak diedit
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label className="text-gray-700">Company Address</Label>
                    <Textarea
                      placeholder="Full office address..."
                      value={config.companyAddress}
                      onChange={(e) =>
                        handleChange("companyAddress", e.target.value)
                      }
                      className="min-h-[100px] resize-none max-w-md"
                      readOnly={!isEditing}
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label className="text-gray-700">Official Email</Label>
                    <Input
                      type="email"
                      placeholder="billing@cmlabs.co"
                      value={config.companyEmail}
                      onChange={(e) =>
                        handleChange("companyEmail", e.target.value)
                      }
                      className="max-w-md"
                      readOnly={!isEditing}
                    />
                  </div>
                </div>
              </div>

              {/* KOLOM KANAN: FINANCIAL */}
              {/* Hapus bg-gray-50/50 agar warna putih sama dengan kiri */}
              <div className="p-6 lg:p-8 space-y-6">
                <div className="flex items-center gap-2 mb-3">
                  <div className="p-2 bg-[#5A4FB5]/10 rounded-md text-[#5A4FB5]">
                    <PercentBadgeIcon className="w-5 h-5" />
                  </div>
                  <h4 className="text-sm font-bold text-gray-900 tracking-wide">
                    Tax Rate Configuration
                  </h4>
                </div>

                <div className="space-y-6">
                  <div className="grid gap-2 max-w-[240px]">
                    <Label className="text-gray-700">Default Tax Rate (%)</Label>
                    <div className="relative">
                      <Input
                        type="number"
                        placeholder="10"
                        value={config.defaultTax}
                        onChange={(e) =>
                          handleChange("defaultTax", e.target.value)
                        }
                        // 👇 Class "ajaib" untuk menghilangkan panah angka & padding kanan
                        className="pr-10 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        readOnly={!isEditing}
                      />
                    </div>
                    <p className="text-xs text-gray-500 leading-relaxed">
                      This percentage will be automatically pre-filled when you
                      create a new invoice. You can still adjust it manually per
                      invoice.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
