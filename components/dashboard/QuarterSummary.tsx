"use client";

import useSWR from "swr";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { CheckCircle2, FileText, TrendingUp, Loader2, ArrowRight } from "lucide-react";
import { fetcher } from "@/lib/fetcher";
import QuarterSummaryDialog from "./QuarterSummaryDialog"; // Import Modal tadi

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
      icon: TrendingUp,
      color: "bg-green-500/20 text-green-400",
    },
    {
      label: "Deals Won",
      value: `${summaryData?.data?.deals || 0} Deals`,
      icon: CheckCircle2,
      color: "bg-blue-500/20 text-blue-400",
    },
    {
      label: "Average Size",
      value: formatRupiah(summaryData?.data?.average || 0),
      icon: FileText,
      color: "bg-orange-500/20 text-orange-400",
    },
  ];

  return (
    <Dialog>
      <Card className="flex flex-col">
        <CardHeader className="justify-center">
          <CardTitle className="text-lg font-bold text-center">
             Quarter {quarter} Summary {yearDisplay}
          </CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-3 justify-center">
          {isLoading ? (
            <div className="flex items-center justify-center h-[200px]">
               <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
            </div>
          ) : (
            stats.map((item, index) => {
              const Icon = item.icon;
              return (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-gray-900 text-white rounded-lg shadow-md border border-gray-800"
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${item.color}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    
                    <div>
                      <p className="text-xs text-gray-400 uppercase font-semibold tracking-wide">
                        {item.label}
                      </p>
                      <p className="text-lg font-bold text-white mt-0.5">
                        {item.value}
                      </p>
                    </div>
                  </div>

                  {/* TOMBOL PEMICU MODAL */}
                  <DialogTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon" 
                      className="text-gray-400 hover:text-white hover:bg-white/10"
                    >
                      <ArrowRight className="w-5 h-5" />
                    </Button>
                  </DialogTrigger>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
      
      {/* ISI MODAL (Dipisah agar logic navigasinya terisolasi) */}
      <QuarterSummaryDialog 
      key={`${targetYear}-${targetMonth}`}
      initialDate={new Date(targetYear, targetMonth, 1)} 
      />

    </Dialog>
  );
}