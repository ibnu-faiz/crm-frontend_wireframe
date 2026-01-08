"use client";

import { useRef, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Phone, MapPin, Mail, Edit2, Loader2, Check, X, Trash2, UploadCloud } from 'lucide-react';
import { TeamMember } from '@/lib/types';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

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
      toast.error("Gagal! File melebihi 2MB.");
      event.target.value = ''; 
      return;
    }

    setPreview(URL.createObjectURL(file));
    setSelectedFile(file);
    event.target.value = '';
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

    const token = localStorage.getItem("token");
    const toastId = toast.loading("Mengupload foto...");

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const res = await fetch(`${apiUrl}/profile/avatar`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (!res.ok) throw new Error("Gagal upload");

      toast.success("Foto berhasil diperbarui!", { id: toastId });
      await mutate(); 
      handleCancelPreview();
      
    } catch (error) {
      console.error(error);
      toast.error("Gagal mengupload foto", { id: toastId });
    } finally {
      setIsUploading(false);
    }
  };

  // 2. DELETE (HAPUS) - SUDAH DIPERBARUI
  const handleDeleteAvatar = async () => {
    if (!confirm("Yakin ingin menghapus foto profil ini?")) return;

    setIsDeleting(true);
    setIsMenuOpen(false); // Tutup menu opsi
    
    const token = localStorage.getItem("token");
    const toastId = toast.loading("Menghapus foto...");

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      
      // Request ke endpoint DELETE yang baru dibuat
      const res = await fetch(`${apiUrl}/profile/avatar`, {
        method: "DELETE", // Method DELETE
        headers: { 
            Authorization: `Bearer ${token}` // Hanya butuh Token
        },
        // Body KOSONG (DELETE standard tidak butuh body)
      });

      if (!res.ok) {
        // Coba baca pesan error dari backend jika ada
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.message || "Gagal menghapus");
      }

      toast.success("Foto profil dihapus", { id: toastId });
      
      await mutate(); // Refresh data user agar UI kembali ke inisial
      
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Gagal menghapus foto", { id: toastId });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Card className="border-gray-200 shadow-sm bg-white h-full">
      <CardContent className="p-8 flex flex-col items-center text-center h-full">
        
        {/* --- AREA AVATAR --- */}
        <div className="relative mb-2 mt-2 group w-28 h-28">
          <Avatar className="w-full h-full border-4 border-white shadow-md bg-gray-100 cursor-pointer overflow-hidden" onClick={handleAvatarClick}>
            <AvatarImage 
                src={preview || user.avatar || undefined} 
                className={`object-cover transition-all duration-300 
                  ${(isMenuOpen || isUploading || isDeleting) ? 'brightness-50 blur-[2px]' : ''} 
                  ${!selectedFile && !isMenuOpen ? 'group-hover:brightness-75' : ''}
                `}
            />
            <AvatarFallback className="text-4xl font-bold bg-gray-900 text-white">
              {user.name?.split(" ").map((n) => n[0]).join("")}
            </AvatarFallback>
          </Avatar>

          {/* HOVER ICON (Pensil) */}
          {!isMenuOpen && !selectedFile && !isUploading && !isDeleting && (
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
              <Edit2 className="w-8 h-8 text-white drop-shadow-md" />
            </div>
          )}

          {/* MENU OPSI (Ganti / Hapus) */}
          {isMenuOpen && !selectedFile && !isUploading && !isDeleting && (
             <div className="absolute inset-0 flex flex-col items-center justify-center z-20 animate-in fade-in zoom-in-95 duration-200">
                <div className="flex gap-3">
                    {/* Tombol Upload */}
                    <button 
                        onClick={(e) => { e.stopPropagation(); triggerFileInput(); }}
                        className="p-2 bg-white/20 hover:bg-white/40 rounded-full backdrop-blur-sm text-white transition-colors"
                        title="Ganti Foto"
                    >
                        <UploadCloud className="w-5 h-5" />
                    </button>

                    {/* Tombol Hapus (Hanya muncul jika user punya avatar) */}
                    {user.avatar && (
                        <button 
                            onClick={(e) => { e.stopPropagation(); handleDeleteAvatar(); }}
                            className="p-2 bg-red-500/20 hover:bg-red-500/60 rounded-full backdrop-blur-sm text-red-200 hover:text-white transition-colors"
                            title="Hapus Foto"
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

          {/* LOADING STATE */}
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

        {/* --- TOMBOL SIMPAN/BATAL (Mode Preview) --- */}
        {selectedFile && !isUploading && (
            <div className="flex items-center gap-2 mb-4 animate-in slide-in-from-top-2">
                <Button 
                    size="sm" 
                    variant="outline" 
                    className="h-8 px-3 text-red-600 border-red-200 hover:bg-red-50 text-xs"
                    onClick={handleCancelPreview}
                >
                    <X className="w-3.5 h-3.5 mr-1.5" /> Cancle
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
        
        {/* Cancel Text Helper */}
        {isMenuOpen && !selectedFile && (
            <p className="text-xs text-gray-400 mb-4 cursor-pointer hover:underline" onClick={() => setIsMenuOpen(false)}>
                Cancel Edit
            </p>
        )}

        {/* User Details */}
        <h2 className={`text-xl font-bold text-gray-900 mb-1 ${selectedFile ? '' : 'mt-4'}`}>
            {user.name}
        </h2>
        
        <Badge
          variant="outline"
          className="mb-8 px-4 py-1 text-sm font-normal bg-gray-900 text-white hover:bg-gray-600 capitalize"
        >
          {user.status ? user.status.toLowerCase().replace("_", " ") : "active"}
        </Badge>

        <div className="w-full space-y-5 border-t border-gray-300 pt-8 text-left">
          <div className="flex items-center gap-4 text-gray-900">
            <div className="p-2 rounded-md">
              <Phone className="w-5 h-5 text-gray-900" />
            </div>
            <span className="text-sm font-medium">{user.phone || "-"}</span>
          </div>

          <div className="flex items-center gap-4 text-gray-900">
            <div className="p-2 rounded-md">
              <MapPin className="w-5 h-5 text-gray-900" />
            </div>
            <span className="text-sm font-medium">{user.location || "-"}</span>
          </div>

          <div className="flex items-center gap-4 text-gray-900">
            <div className="p-2 rounded-md">
              <Mail className="w-5 h-5 text-gray-900" />
            </div>
            <span className="text-sm font-medium truncate" title={user.email}>
              {user.email}
            </span>
          </div>
        </div>

      </CardContent>
    </Card>
  );
}