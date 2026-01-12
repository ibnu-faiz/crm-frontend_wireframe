'use client';

import { useState } from 'react';
import Sidebar from '@/components/layout/Sidebar';
import Navbar from '@/components/layout/Navbar';

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // 1. Buat State untuk menyimpan status Sidebar (Default: true/terbuka)
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // 2. Buat fungsi untuk mengubah status (Toggle)
  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    // 👇 PERUBAHAN DISINI:
    // Hapus 'bg-gray-50'
    // Ganti jadi 'bg-brand-gradient dark:bg-brand-gradient-dark'
    // Tambah 'bg-cover' agar gambar/gradient memenuhi area
    <div className="flex h-screen bg-brand-gradient dark:bg-brand-gradient-dark bg-cover bg-fixed">
      
      {/* 3. Oper state 'isOpen' ke Sidebar */}
      <Sidebar isOpen={isSidebarOpen} />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden transition-all duration-300 ease-in-out">
        {/* 4. Oper fungsi 'onToggleSidebar' dan state 'isSidebarOpen' ke Navbar */}
        <header className="w-full relative z-50 flex-none">
          <Navbar 
            onToggleSidebar={toggleSidebar} 
            isSidebarOpen={isSidebarOpen}
          />
        </header>
        
        {/* Konten tetap transparan agar background layout terlihat */}
        <main className="flex-1 overflow-y-auto p-4">
          {children}
        </main>
      </div>
    </div>
  );
} 