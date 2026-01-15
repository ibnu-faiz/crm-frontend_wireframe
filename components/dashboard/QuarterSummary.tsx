"use client";

import { useState } from "react";
import useSWR from "swr";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { ArrowTrendingUpIcon, CreditCardIcon, CheckIcon, ArrowRightIcon } from "@heroicons/react/24/solid";
import { fetcher } from "@/lib/fetcher";
import QuarterSummaryDialog from "./QuarterSummaryDialog"; // Import Modal tadi
import { QuarterSummaryCardSkeleton } from '@/components/dashboard/DashboardSkeletons';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface QuarterSummaryCardProps {
  month?: number;
  year?: number;
}

const formatRupiah = (value: number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
};

export default function QuarterSummaryCard({ month, year }: QuarterSummaryCardProps) {
  // Default ke waktu sekarang jika props kosong
  const [isOpen, setIsOpen] = useState(false);
  const now = new Date();
  const targetMonth = month ?? now.getMonth();
  const targetYear = year ?? now.getFullYear();

  // Fetch data awal untuk tampilan Dashboard
  const { data: summaryData, isLoading } = useSWR(
    `${API_URL}/dashboard/quarter-summary?month=${targetMonth}&year=${targetYear}`,
    fetcher
  );

  const quarter = summaryData?.quarter || 1;
  const yearDisplay = summaryData?.year || targetYear;
  
  // Data Mapping untuk UI
  const stats = [
    {
      label: `Q${quarter} Revenue`,
      value: formatRupiah(summaryData?.data?.revenue || 0),
      icon: ArrowTrendingUpIcon,
      // Warna spesifik untuk Icon (Hijau)
      iconColor: "text-emerald-600",
      bgClass: "bg-emerald-100",
      ringColor: "ring-emerald-50", 
    },
    {
      label: "Deals Won",
      value: `${summaryData?.data?.deals || 0} Deals`,
      icon: CheckIcon,
      // Warna spesifik untuk Icon (Biru)
      iconColor: "text-blue-600/80",
      bgClass: "bg-blue-100",
      ringColor: "ring-blue-50",
    },
    {
      label: "Average Size",
      value: formatRupiah(summaryData?.data?.average || 0),
      icon: CreditCardIcon,
      // Warna spesifik untuk Icon (Orange)
      iconColor: "text-orange-600/80",
      bgClass: "bg-orange-100",
      ringColor: "ring-orange-50",
    },
  ];

  if (isLoading) {
    return <QuarterSummaryCardSkeleton />;
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <Card className="flex flex-col">
        <CardHeader className="justify-center">
          <CardTitle className="text-lg font-bold text-center">
             Quarter {quarter} Summary {yearDisplay}
          </CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-3 justify-center">
          {stats.map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={index}
                // 2. ITEM ROW: Ganti dari Hitam ke 'Purple Glass'
                // - bg-[#5A4FB5]/5 : Background ungu sangat muda
                // - border-[#5A4FB5]/10 : Border ungu halus
                // - hover:bg-[#5A4FB5]/10 : Efek hover sedikit lebih gelap
                className="group flex items-center justify-between p-3 rounded-xl border border-[#5A4FB5]/10 bg-[#5A4FB5]/5 hover:border-[#CAA9FF] hover:shadow-sm transition-all duration-300"
              >
                <div className="flex items-center gap-4">
                  {/* 3. ICON BOX: Putih agar kontras dengan background ungu muda */}
                  <div className={`w-12 h-12 rounded-xl ${item.bgClass} flex items-center justify-center shadow-sm ring-4 ${item.ringColor}`}>
                    <Icon className={`w-6 h-6 ${item.iconColor}`} />
                  </div>
                  
                  {/* 4. TEXT: Gelap agar terbaca */}
                  <div>
                    <p className="text-[10px] uppercase font-bold tracking-wider text-gray-600 mb-0.5">
                      {item.label}
                    </p>
                    <p className="text-lg font-bold text-gray-900">
                      {item.value}
                    </p>
                  </div>
                </div>

                {/* TOMBOL PEMICU MODAL */}
                <DialogTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon" 
                    // Tombol panah jadi ungu saat hover
                    className="text-gray-400 hover:text-[#5A4FB5] transition-colors"
                  >
                    <ArrowRightIcon className="w-5 h-5" />
                  </Button>
                </DialogTrigger>
              </div>
            );
          })}
        </CardContent>
      </Card>
      
      {/* ISI MODAL (Dipisah agar logic navigasinya terisolasi) */}
      <QuarterSummaryDialog 
        key={isOpen ? `open-${targetYear}-${targetMonth}` : "closed"}
        initialDate={new Date(targetYear, targetMonth, 1)} 
      />

    </Dialog>
  );
}