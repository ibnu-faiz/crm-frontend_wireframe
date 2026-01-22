"use client";

import { JSX, useRef, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Phone,
  MapPin,
  Mail,
  Edit2,
  Loader2,
  Check,
  X,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { TeamMember } from "@/lib/types";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  PlayIcon,
  PauseIcon,
  RocketLaunchIcon,
  BriefcaseIcon,
} from "@heroicons/react/24/solid";
import DeleteAvatarDialog from "@/components/profile/DeleteAvatarDialog"; 

interface ProfileSidebarProps {
  user: TeamMember;
  mutate: () => void;
}

export default function ProfileSidebar({ user, mutate }: ProfileSidebarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // State
  const [preview, setPreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  
  // 👇 State baru untuk Dialog
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false); 
  const [isDeleting, setIsDeleting] = useState(false);

  // --- HANDLERS ---

  const handleAvatarClick = () => {
    if (selectedFile || isUploading || isDeleting) return;
    setIsMenuOpen(!isMenuOpen);
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
    setIsMenuOpen(false);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast.warning(
        <span className="text-sm text-gray-600">
          <span className="font-bold text-gray-950">Notification : </span>
          <span className="font-normal">Failed! File size exceeds 2MB.</span>
        </span>,
      );
      event.target.value = "";
      return;
    }

    setPreview(URL.createObjectURL(file));
    setSelectedFile(file);
    event.target.value = "";
  };

  const handleCancelPreview = () => {
    setPreview(null);
    setSelectedFile(null);
  };

  // 1. SAVE (UPLOAD)
  const handleSave = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append("avatar", selectedFile);

    const token = sessionStorage.getItem("token");
    const toastId = toast.loading("Uploading photo...");

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const res = await fetch(`${apiUrl}/profile/avatar`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (!res.ok) throw new Error("Gagal upload");

      toast.success(
        <span className="text-sm text-gray-600">
          <span className="font-bold text-gray-950">Notification : </span>
          <span className="font-normal">Photo updated successfully.</span>
        </span>,
        { id: toastId },
      );
      await mutate();
      handleCancelPreview();
    } catch (error) {
      console.error(error);
      toast.error(
        <span className="text-sm text-gray-600">
          <span className="font-bold text-gray-950">Notification : </span>
          <span className="font-normal">Failed to upload photo.</span>
        </span>,
        { id: toastId },
      );
    } finally {
      setIsUploading(false);
    }
  };

  // 2. DELETE (LOGIKA EKSEKUSI)
  // Fungsi ini HANYA dipanggil saat tombol "Delete" di dalam Dialog ditekan
  const onConfirmDelete = async () => {
    setIsDeleting(true);
    // Modal jangan ditutup dulu biar loading terlihat di tombol dialognya

    const token = sessionStorage.getItem("token");
    const toastId = toast.loading("Deleting photo...");

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

      const res = await fetch(`${apiUrl}/profile/avatar`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.message || "Gagal menghapus");
      }

      toast.success(
        <span className="text-sm text-gray-600">
          <span className="font-bold text-gray-950">Notification : </span>
          <span className="font-normal">Profile photo deleted.</span>
        </span>,
        { id: toastId },
      );

      await mutate(); 
      setIsDeleteDialogOpen(false); // ✅ Tutup dialog setelah sukses

    } catch (error: any) {
      console.error(error);
      const msg = error.message || "Failed to delete photo";

      toast.error(
        <span className="text-sm text-gray-600">
          <span className="font-bold text-gray-950">Notification : </span>
          <span className="font-normal">{msg}</span>
        </span>,
        { id: toastId },
      );
    } finally {
      setIsDeleting(false);
    }
  };

  // --- HELPER UNTUK STATUS WARNA/ICON ---
  const statusColors: Record<string, string> = {
    ACTIVE: "bg-emerald-600 hover:bg-emerald-700 text-white",
    INACTIVE: "bg-gray-600 hover:bg-gray-700 text-white",
    ONBOARDING: "bg-blue-600 hover:bg-blue-700 text-white",
    ON_LEAVE: "bg-amber-600 hover:bg-amber-700 text-white",
  };

  const statusLabels: Record<string, string> = {
    ACTIVE: "Active",
    INACTIVE: "Inactive",
    ONBOARDING: "Onboarding",
    ON_LEAVE: "On Leave",
  };

  const statusIcons: Record<string, JSX.Element> = {
    ACTIVE: <PlayIcon className="w-4 h-4 mr-1 inline-block" />,
    INACTIVE: <PauseIcon className="w-4 h-4 mr-1 inline-block" />,
    ONBOARDING: <RocketLaunchIcon className="w-4 h-4 mr-1 inline-block" />,
    ON_LEAVE: <BriefcaseIcon className="w-4 h-4 mr-1 inline-block" />,
  };

  return (
    <Card className="border-gray-200 shadow-sm bg-white h-full">
      <CardContent className="p-6 flex flex-col items-center text-center h-full">
        {/* --- AREA AVATAR --- */}
        <div className="relative mb-4 group w-28 h-28 shrink-0">
          <Avatar
            className="w-full h-full border-4 border-[#5A4FB5]/20 shadow-xl cursor-pointer overflow-hidden"
            onClick={handleAvatarClick}
          >
            <AvatarImage
              src={preview || user.avatar || undefined}
              className={`object-cover transition-all duration-300 
                  ${isMenuOpen || isUploading || isDeleting ? "brightness-50 blur-[2px]" : ""} 
                  ${!selectedFile && !isMenuOpen ? "group-hover:brightness-75" : ""}
                `}
            />
            <AvatarFallback
              variant="brandSoft"
              className="text-4xl font-bold"
              name={user.name}
            />
          </Avatar>

          {!isMenuOpen && !selectedFile && !isUploading && !isDeleting && (
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
              <Edit2 className="w-8 h-8 text-white drop-shadow-md" />
            </div>
          )}

          {isMenuOpen && !selectedFile && !isUploading && !isDeleting && (
            <div className="absolute inset-0 flex flex-col items-center justify-center z-20 animate-in fade-in zoom-in-95 duration-200">
              <div className="flex gap-3">
                {/* TOMBOL UPLOAD */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    triggerFileInput();
                  }}
                  className="p-2 bg-white/20 hover:bg-white/40 rounded-full backdrop-blur-sm text-white transition-colors"
                  title="Upload Photo"
                >
                  <UploadCloud className="w-5 h-5" />
                </button>

                {/* TOMBOL DELETE (MEMBUKA DIALOG) */}
                {user.avatar && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsMenuOpen(false); // Tutup menu edit
                      setIsDeleteDialogOpen(true); // 👇 Buka Dialog
                    }}
                    className="p-2 bg-red-500/20 hover:bg-red-500/60 rounded-full backdrop-blur-sm text-red-200 hover:text-white transition-colors"
                    title="Delete Photo"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                )}
              </div>
              <span className="text-[10px] text-white/90 mt-2 font-medium bg-black/40 px-2 py-0.5 rounded-full">
                Max 2MB
              </span>
            </div>
          )}

          {(isUploading || isDeleting) && (
            <div className="absolute inset-0 flex items-center justify-center z-30">
              <Loader2 className="w-8 h-8 text-white animate-spin" />
            </div>
          )}
        </div>

        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/png, image/jpeg, image/jpg, image/webp"
          className="hidden"
        />

        {/* --- TOMBOL SIMPAN/BATAL UPLOAD --- */}
        {selectedFile && !isUploading && (
          <div className="flex items-center gap-2 mb-4 animate-in slide-in-from-top-2">
            <Button
              size="sm"
              variant="outline"
              className="h-8 px-3 text-red-500 border-red-200 hover:bg-red-200 hover:text-red-700 text-xs"
              onClick={handleCancelPreview}
            >
              <X className="w-3.5 h-3.5 mr-1.5" /> Cancel
            </Button>
            <Button
              size="sm"
              className="h-8 px-3 bg-green-600 hover:bg-green-700 text-white text-xs"
              onClick={handleSave}
            >
              <Check className="w-3.5 h-3.5 mr-1.5" /> Save
            </Button>
          </div>
        )}

        {isMenuOpen && !selectedFile && (
          <p
            className="text-xs text-red-500 mb-4 cursor-pointer hover:underline"
            onClick={() => setIsMenuOpen(false)}
          >
            Cancel Edit
          </p>
        )}

        {/* User Details */}
        <h2 className="text-xl font-bold text-gray-900 mb-3 leading-tight">
          {user.name}
        </h2>

        <Badge
          variant="outline"
          className={`
            mb-6 px-3  py-1 text-sm font-semibold border-none capitalize 
            ${statusColors[user.status || "ACTIVE"]}
          `}
        >
          <div className="flex items-center">
            {statusIcons[user.status || "ACTIVE"]}
            {statusLabels[user.status || "ACTIVE"]}
          </div>
        </Badge>

        {/* --- CONTACT LIST --- */}
        <div className="w-full pt-6 border-t border-gray-300 flex flex-col gap-4 text-left">
          {/* PHONE */}
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-md bg-transparant shrink-0">
              <Phone className="w-5 h-5 text-[#5A4FB5]" />
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="text-sm font-medium text-gray-900 truncate">
                {user.phone || "-"}
              </span>
            </div>
          </div>

          {/* LOCATION */}
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-md bg-transparant shrink-0">
              <MapPin className="w-5 h-5 text-[#5A4FB5]" />
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="text-sm font-medium text-gray-900 truncate">
                {user.location || "-"}
              </span>
            </div>
          </div>

          {/* EMAIL */}
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-md bg-transparant shrink-0">
              <Mail className="w-5 h-5 text-[#5A4FB5]" />
            </div>
            <div className="flex flex-col overflow-hidden">
              <span
                className="text-sm font-medium text-gray-900 truncate"
                title={user.email}
              >
                {user.email}
              </span>
            </div>
          </div>
        </div>

        {/* 👇 KOMPONEN DIALOG TERPISAH DIPASANG DI SINI */}
        <DeleteAvatarDialog 
          open={isDeleteDialogOpen}
          onOpenChange={setIsDeleteDialogOpen}
          onConfirm={onConfirmDelete}
          isLoading={isDeleting}
        />

      </CardContent>
    </Card>
  );
}