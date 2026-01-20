"use client";

import { useState } from "react";
import Sidebar from "@/components/layout/Sidebar";
import Navbar from "@/components/layout/Navbar";
// 1. IMPORT TOASTER & ICON
import { Toaster } from "sonner";
import {
  ExclamationTriangleIcon,
  CheckCircleIcon,
  InformationCircleIcon,
} from "@heroicons/react/24/solid";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <div className="flex h-screen bg-brand-gradient dark:bg-brand-gradient-dark bg-cover bg-fixed">
      {/* 2. PASANG CONFIG TOASTER DISINI (Sekali seumur hidup) */}
      <Toaster
  position="top-right"
  closeButton
  richColors={false}
  
  // 1. UPDATE ICON: Tambahkan 'self-start' dan 'mt-1'
  // 'self-start': Paksa icon ke atas (mengabaikan center parent)
  // 'mt-1': Turunkan dikit (4px) biar pas sejajar sama mata huruf Title
  icons={{
    success: <CheckCircleIcon className="w-5 h-5 text-[#257047] self-start mt-0.5" />,
    
    warning: <ExclamationTriangleIcon className="w-5 h-5 text-[#FFAB00] self-start mt-0.5" />,
    
    error: <ExclamationTriangleIcon className="w-5 h-5 text-[#C11106] self-start mt-0.5" />,
    
    info: <InformationCircleIcon className="w-5 h-5 text-[#2D8EFF] self-start mt-0.5" />,
  }}

  toastOptions={{
    unstyled: false,
    classNames: {
      // 2. UPDATE TOAST: Pakai '!items-start' (PENTING PAKAI TANDA SERU)
      toast: "group border shadow-md flex gap-3 !items-start p-4 w-full max-w-md",

      title: "!font-bold text-sm text-gray-950",
      description: "text-xs text-gray-600 mt-1 leading-relaxed",
      
      actionButton: "bg-zinc-900 text-white",
      cancelButton: "bg-zinc-100 text-zinc-900",
      closeButton: "opacity-0 group-hover:opacity-100 transition-opacity bg-transparent hover:bg-black/5 top-2 right-2",

      // 3. UPDATE BACKGROUND: Pakai '/25' agar tebal (1/4 opacity)
      // Ini akan membuat warnanya jauh lebih terlihat dibanding sebelumnya (/10)
      
    success: "!bg-[#F0FDF4] !border-[#257047]",

    // Warning: Kuning Sangat Muda (Ivory)
    warning: "!bg-[#FEFCE8] !border-[#FFAB00]",

    // Error: Merah Sangat Muda (Snow)
    error: "!bg-[#FEF2F2] !border-[#C11106]",

    // Info: Biru Sangat Muda (Alice Blue)
    info: "!bg-[#EFF6FF] !border-[#2D8EFF]",
    },
  }}
/>

      <Sidebar isOpen={isSidebarOpen} />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden transition-all duration-300 ease-in-out">
        <header className="w-full relative z-50 flex-none">
          <Navbar
            onToggleSidebar={toggleSidebar}
            isSidebarOpen={isSidebarOpen}
          />
        </header>

        <main className="flex-1 overflow-y-auto p-4">{children}</main>
      </div>
    </div>
  );
}
