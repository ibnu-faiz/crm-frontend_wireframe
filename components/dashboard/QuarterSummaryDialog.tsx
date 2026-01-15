"use client";

import { useState, useEffect } from "react";
import useSWR from "swr";
import { DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
// ScrollArea DIHAPUS agar tidak konflik
import {
  Loader2,
  Building2,
  Calendar,
} from "lucide-react";
import { ArrowTrendingUpIcon, CreditCardIcon, CheckIcon, ArrowRightIcon, ArrowLeftIcon, XMarkIcon } from "@heroicons/react/24/solid";
import { fetcher } from "@/lib/fetcher";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const formatRupiah = (value: number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
};

const formatCompactRupiah = (number: number) => {
  return Intl.NumberFormat("id-ID", {
    notation: "compact",
    compactDisplay: "short",
    maximumFractionDigits: 1,
  }).format(number);
};

interface TopLead {
  id: string;
  title: string;
  company: string;
  value: number;
  wonAt: string;
}

export default function QuarterSummaryDialog({
  initialDate,
}: {
  initialDate: Date;
}) {
  const [viewDate, setViewDate] = useState(initialDate);

  useEffect(() => {
    setViewDate(initialDate);
  }, [initialDate]);

  const month = viewDate.getMonth();
  const year = viewDate.getFullYear();

  const { data, isLoading } = useSWR(
    `${API_URL}/dashboard/quarter-summary?month=${month}&year=${year}&includeDetails=true`,
    fetcher
  );

  const summary = data?.data || { revenue: 0, deals: 0, average: 0 };
  const topLeads: TopLead[] = data?.topLeads || [];
  const quarterNumber = data?.quarter || Math.floor(month / 3) + 1;
  const rangeLabel = data?.rangeLabel || "";

  const handlePrev = () =>
    setViewDate((d) => new Date(d.getFullYear(), d.getMonth() - 3, 1));
  const handleNext = () =>
    setViewDate((d) => new Date(d.getFullYear(), d.getMonth() + 3, 1));

  return (
    <DialogContent className="sm:max-w-2xl max-h-[90vh] flex flex-col p-0 gap-0 overflow-hidden border-none shadow-2xl bg-white">
      
      {/* --- HEADER --- */}
      {/* shrink-0: Agar header tidak mengecil saat konten di scroll */}
      <div className="p-5 border-b border-gray-100 bg-white sticky top-0 z-10 shrink-0">
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            size="icon"
            onClick={handlePrev}
            className="h-9 w-9 rounded-full text-gray-400 hover:text-[#5A4FB5] hover:bg-[#5A4FB5]/10 transition-colors"
          >
            <ArrowLeftIcon className="w-5 h-5" />
          </Button>
          
          <div className="text-center">
            <DialogTitle className="text-xl font-bold tracking-tight text-gray-900">
              Q{quarterNumber} {year} Report
            </DialogTitle>
            <div className="flex items-center justify-center gap-1.5 mt-1 text-xs font-medium text-gray-500 bg-gray-50 px-3 py-1 rounded-full w-fit mx-auto border border-gray-100">
               <Calendar className="w-3 h-3 text-[#5A4FB5]" />
               {rangeLabel}
            </div>
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={handleNext}
            className="h-9 w-9 rounded-full text-gray-400 hover:text-[#5A4FB5] hover:bg-[#5A4FB5]/10 transition-colors"
          >
            <ArrowRightIcon className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* --- CONTENT AREA (SCROLLABLE) --- */}
      {/* overflow-y-auto: Kunci agar bisa scroll vertikal dengan lancar */}
      <div className="flex-1 overflow-y-auto bg-white custom-scrollbar">
        <div className="p-6 space-y-8">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-24 space-y-4 text-gray-300">
              <div className="p-4 rounded-full bg-gray-50">
                 <Loader2 className="w-8 h-8 animate-spin text-[#5A4FB5]" />
              </div>
              <span className="text-sm font-medium text-gray-500">Retrieving quarter data...</span>
            </div>
          ) : (
            <>
              {/* 1. KEY METRICS GRID (Soft Glass Style) */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Revenue Card */}
                <Card className="bg-emerald-50/40 border border-emerald-100 shadow-sm">
                  <CardContent className="p-5 flex flex-col items-center text-center">
                    <div className="p-3 bg-emerald-100 rounded-2xl text-emerald-600 mb-3 ring-4 ring-emerald-50">
                      <ArrowTrendingUpIcon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-bold text-gray-600 uppercase tracking-widest mb-1">
                      Total Revenue
                    </span>
                    <p className="text-2xl font-bold text-gray-900">
                      {formatCompactRupiah(summary.revenue)}
                    </p>
                  </CardContent>
                </Card>

                {/* Deals Card */}
                <Card className="bg-blue-50/40 border border-blue-100 shadow-sm">
                  <CardContent className="p-5 flex flex-col items-center text-center">
                    <div className="p-3 bg-blue-100 rounded-2xl text-blue-600 mb-3 ring-4 ring-blue-50">
                      <CheckIcon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-bold text-gray-600 uppercase tracking-widest mb-1">
                      Deals Won
                    </span>
                    <p className="text-2xl font-bold text-gray-900">
                      {summary.deals}
                    </p>
                  </CardContent>
                </Card>

                {/* Avg Size Card */}
                <Card className="bg-orange-50/40 border border-orange-100 shadow-sm">
                  <CardContent className="p-5 flex flex-col items-center text-center">
                    <div className="p-3 bg-orange-100 rounded-2xl text-orange-600 mb-3 ring-4 ring-orange-50">
                      <CreditCardIcon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-bold text-gray-600 uppercase tracking-widest mb-1">
                      Avg Deal Size
                    </span>
                    <p className="text-2xl font-bold text-gray-900">
                      {formatCompactRupiah(summary.average)}
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* 2. TOP DEALS LIST */}
              <div>
                <div className="flex items-center justify-between mb-4">
                   <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                     <div className="w-1.5 h-5 bg-[#5A4FB5] rounded-full"></div>
                     Top Contributions
                   </h4>
                   <span className="text-[10px] bg-[#5A4FB5]/10 text-[#5A4FB5] px-2 py-1 rounded-md font-medium">
                      Sorted by Value
                   </span>
                </div>

                {topLeads.length > 0 ? (
                  <div className="border border-gray-100 rounded-2xl overflow-hidden shadow-sm bg-white">
                    {topLeads.map((lead, idx) => (
                      <div
                        key={lead.id}
                        // List Item: Hover effect ungu muda (Glass Brand)
                        className="group flex items-center justify-between p-4 border-b border-gray-50 last:border-0 hover:bg-[#5A4FB5]/5 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          {/* Rank Circle: Brand Color */}
                          <div className={`flex items-center justify-center w-8 h-8 rounded-full font-bold text-xs transition-colors ${
                              idx < 3 
                              ? "bg-[#5A4FB5]/10 text-[#5A4FB5] group-hover:bg-[#5A4FB5] group-hover:text-white" 
                              : "bg-gray-50 text-gray-400"
                          }`}>
                            #{idx + 1}
                          </div>
                          
                          <div>
                            <p className="text-sm font-semibold text-gray-900 truncate max-w-[180px] group-hover:text-[#5A4FB5] transition-colors">
                              {lead.title}
                            </p>
                            <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-0.5">
                              <Building2 className="w-3 h-3 opacity-50" />
                              {lead.company}
                            </div>
                          </div>
                        </div>

                        <div className="text-right">
                          <p className="text-sm font-bold text-gray-900">
                            {formatRupiah(lead.value)}
                          </p>
                          <p className="text-[10px] text-gray-400 font-medium">
                            {new Date(lead.wonAt).toLocaleDateString("id-ID", {
                              day: "numeric",
                              month: "short",
                            })}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-10 border-2 border-dashed border-gray-100 rounded-2xl text-center bg-gray-50/50">
                    <XMarkIcon className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500 font-medium text-sm">No deals closed in this quarter yet.</p>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* --- FOOTER --- */}
      {/* shrink-0: Agar footer selalu di bawah dan tidak penyet */}
      <div className="p-3 bg-gray-50 border-t border-gray-100 text-center shrink-0">
        <p className="text-[10px] text-gray-400 font-medium">
          Confidential Report • Generated by System
        </p>
      </div>
      
    </DialogContent>
  );
}