"use client";

import { usePathname } from "next/navigation";

export default function UniversalSkeleton() {
  const pathname = usePathname();
  const isAuthPage = ["/login", "/register", "/forgot-password"].includes(pathname);

  // --- TAMPILAN 1: SKELETON UNTUK HALAMAN AUTH (GLASS STYLE) ---
  if (isAuthPage) {
    return (
      // Hapus bg-color agar background gradient asli dari Layout terlihat
      <div className="min-h-screen w-full flex items-center justify-center p-4">
        
        {/* Card Skeleton: Ukuran dimiripkan dengan Login Page (max-w-4xl) */}
        <div className="w-full max-w-4xl h-[550px] bg-white/10 backdrop-blur-md rounded-3xl shadow-2xl border border-white/20 flex overflow-hidden animate-pulse">
          
          {/* Panel Kiri (Hanya muncul di Desktop) - Ceritanya ini bagian gambar/dekorasi */}
          <div className="hidden md:block w-1/2 bg-white/5 border-r border-white/10 relative">
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-white/10 rounded-full blur-xl" />
          </div>

          {/* Panel Kanan (Form Placeholder) */}
          <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center space-y-6">
            {/* Title Placeholder */}
            <div className="h-10 w-48 bg-white/20 rounded-lg mx-auto mb-4" />

            {/* Google Button Placeholder */}
            <div className="flex justify-center mb-4">
               <div className="h-12 w-12 rounded-full bg-white/20" />
            </div>

            {/* Inputs Placeholder */}
            <div className="space-y-4">
              <div className="h-12 w-full bg-white/10 rounded-full border border-white/10" />
              <div className="h-12 w-full bg-white/10 rounded-full border border-white/10" />
            </div>

            {/* Button Placeholder */}
            <div className="h-12 w-1/2 bg-white/20 rounded-full mx-auto mt-6" />
          </div>
        </div>
      </div>
    );
  }

  // --- TAMPILAN 2: SKELETON UNTUK DASHBOARD (GLASS STYLE) ---
  return (
    // Hapus bg-brand-gradient disini, biarkan transparan agar bg body terlihat
    <div className="flex h-screen w-full overflow-hidden">
      
      {/* Sidebar Skeleton (Glass Effect) */}
      <div className="hidden md:flex w-64 flex-col gap-4 p-4 border-r border-white/10 bg-white/5 backdrop-blur-sm">
        {/* Logo Area */}
        <div className="h-10 w-32 bg-white/20 rounded-md animate-pulse mb-6" />
        
        {/* Menu Items */}
        <div className="space-y-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="flex items-center gap-3 p-2 rounded-lg">
              <div className="w-8 h-8 rounded-full bg-white/10 animate-pulse" />
              <div className="h-4 w-24 bg-white/10 rounded animate-pulse" />
            </div>
          ))}
        </div>
      </div>

      {/* Main Content Skeleton */}
      <div className="flex-1 flex flex-col">
        
        {/* Header Skeleton (Glass Effect) */}
        <div className="h-16 border-b border-white/10 flex items-center justify-end px-6 gap-4 bg-white/5 backdrop-blur-sm">
           <div className="w-32 h-8 bg-white/10 rounded-full animate-pulse" />
           <div className="w-10 h-10 rounded-full bg-white/20 animate-pulse border-2 border-white/10" />
        </div>

        {/* Page Content Area */}
        <div className="flex-1 p-6 space-y-6 overflow-hidden">
           {/* Title Placeholder */}
           <div className="h-8 w-48 bg-white/20 rounded animate-pulse" />
           
           {/* Grid Cards Placeholder (3 Kolom) */}
           <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-32 bg-white/10 backdrop-blur-md rounded-xl border border-white/10 animate-pulse" />
              ))}
           </div>

           {/* Big Table/Card Placeholder */}
           <div className="w-full h-96 bg-white/10 backdrop-blur-md rounded-xl border border-white/10 animate-pulse p-4 space-y-4">
              {/* Fake Table Rows */}
              {[1, 2, 3, 4].map((i) => (
                 <div key={i} className="w-full h-12 bg-white/5 rounded-lg" />
              ))}
           </div>
        </div>
      </div>
    </div>
  );
}