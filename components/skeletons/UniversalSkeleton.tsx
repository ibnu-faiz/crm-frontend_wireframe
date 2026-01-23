"use client";

import { usePathname } from "next/navigation";

export default function UniversalSkeleton() {
  const pathname = usePathname();
  const isAuthPage = ["/login", "/register", "/forgot-password"].includes(
    pathname,
  );

  // --- TAMPILAN 1: SKELETON UNTUK HALAMAN AUTH (GLASS STYLE) ---
  if (isAuthPage) {
    return (
      // HAPUS bg-color di sini agar gradasi asli layout tetap terlihat
      <div className="min-h-screen w-full flex items-center justify-center p-4">
        {/* CARD GLASS: Transparan dengan Blur & Border Halus */}
        <div className="w-full max-w-4xl bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl rounded-3xl overflow-hidden flex flex-col md:flex-row animate-pulse">
          {/* 1. PANEL KIRI (Form Area) */}
          <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col items-center justify-center relative">
            {/* Title Placeholder */}
            <div className="h-9 w-32 bg-white/20 rounded-lg mb-6" />

            {/* Google Button Circle */}
            <div className="h-12 w-12 bg-white/20 rounded-full mb-4" />

            {/* Divider Text */}
            <div className="h-3 w-40 bg-white/10 rounded mb-6" />

            {/* Inputs Container */}
            <div className="w-full space-y-4">
              {/* Email Input (Bentuk Pil/Bulat) */}
              <div className="h-[50px] w-full bg-white/10 rounded-full border border-white/10" />

              {/* Password Input (Bentuk Pil/Bulat) */}
              <div className="h-[50px] w-full bg-white/10 rounded-full border border-white/10" />
            </div>

            {/* Forgot Password Link */}
            <div className="h-3 w-32 bg-white/10 rounded mt-5 mb-2" />

            {/* Sign In Button (Bentuk Pil, Lebar Setengah) */}
            <div className="h-[52px] w-1/2 bg-white/20 rounded-full mt-4" />

            {/* Mobile Link Placeholder */}
            <div className="md:hidden mt-6 h-3 w-48 bg-white/10 rounded" />
          </div>

          {/* 2. PANEL KANAN (Decoration Area) */}
          {/* Background sedikit lebih terang/gelap transparan untuk membedakan area */}
          <div className="hidden md:flex md:w-1/2 bg-white/5 border-l border-white/10 items-center justify-center p-12 relative overflow-hidden">
            {/* Dekorasi Blobs - Meniru efek glowing di halaman asli */}
            <div className="absolute top-0 right-0 -mr-10 -mt-10 w-40 h-40 rounded-full bg-white/10 blur-3xl" />
            <div className="absolute bottom-0 left-0 -ml-10 -mb-10 w-40 h-40 rounded-full bg-white/10 blur-3xl" />

            {/* Content Tengah Panel Kanan */}
            <div className="w-full flex flex-col items-center z-10 space-y-4">
              {/* Title Hello */}
              <div className="h-8 w-48 bg-white/20 rounded-lg" />

              {/* Subtitle Lines */}
              <div className="flex flex-col items-center space-y-2 w-full mt-2">
                <div className="h-3 w-64 bg-white/10 rounded" />
                <div className="h-3 w-40 bg-white/10 rounded" />
              </div>

              {/* Sign Up Button Outline Placeholder */}
              <div className="h-12 w-40 rounded-full border-2 border-white/10 mt-8" />
            </div>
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
              <div
                key={i}
                className="h-32 bg-white/10 backdrop-blur-md rounded-xl border border-white/10 animate-pulse"
              />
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
