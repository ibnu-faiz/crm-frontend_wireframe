"use client";

import { useState } from "react";
import Sidebar from "@/components/layout/Sidebar";
import Navbar from "@/components/layout/Navbar";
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
      <Toaster
        position="top-right"
        closeButton
        richColors={false}
        icons={{
          success: (
            <CheckCircleIcon className="w-5 h-5 text-[#257047] self-start mt-0.5" />
          ),

          warning: (
            <ExclamationTriangleIcon className="w-5 h-5 text-[#FFAB00] self-start mt-0.5" />
          ),

          error: (
            <ExclamationTriangleIcon className="w-5 h-5 text-[#C11106] self-start mt-0.5" />
          ),

          info: (
            <InformationCircleIcon className="w-5 h-5 text-[#2D8EFF] self-start mt-0.5" />
          ),
        }}
        toastOptions={{
          unstyled: false,
          classNames: {
            toast:
              "group border shadow-md flex gap-3 !items-start p-4 w-full max-w-md",

            title: "!font-bold text-sm text-gray-950",
            description: "text-xs text-gray-600 mt-1 leading-relaxed",

            actionButton: "bg-zinc-900 text-white",
            cancelButton: "bg-zinc-100 text-zinc-900",
            closeButton:
              "opacity-0 group-hover:opacity-100 transition-opacity bg-transparent hover:bg-black/5 top-2 right-2",

            success: "!bg-[#e1f6e9] !border-[#257047]",

            warning: "!bg-[#fff6c4] !border-[#FFAB00]",

            error: "!bg-[#ffdfdd] !border-[#C11106]",

            info: "!bg-[#d8edff] !border-[#2D8EFF]",
          },
        }}
      />

      <Sidebar isOpen={isSidebarOpen} />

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
