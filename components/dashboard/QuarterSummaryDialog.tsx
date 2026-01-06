"use client";

import { useState, useEffect } from "react";
import useSWR from "swr";
import { DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  ArrowLeft,
  ArrowRight,
  DollarSign,
  Trophy,
  TrendingUp,
  Loader2,
  Building2,
} from "lucide-react";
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

// Interface Data Tambahan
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

  // Pastikan Backend mengirim field 'topLeads' dan 'monthlyBreakdown' (Kita akan update backend setelah ini)
  const { data, isLoading } = useSWR(
    `${API_URL}/dashboard/quarter-summary?month=${month}&year=${year}&includeDetails=true`,
    fetcher
  );

  const summary = data?.data || { revenue: 0, deals: 0, average: 0 };
  const topLeads: TopLead[] = data?.topLeads || [];
  const quarterNumber = data?.quarter || Math.floor(month / 3) + 1;
  const rangeLabel = data?.rangeLabel || "";

  // Navigasi
  const handlePrev = () =>
    setViewDate((d) => new Date(d.getFullYear(), d.getMonth() - 3, 1));
  const handleNext = () =>
    setViewDate((d) => new Date(d.getFullYear(), d.getMonth() + 3, 1));

  return (
    <DialogContent className="sm:max-w-2xl max-h-[90vh] flex flex-col p-0 gap-0 overflow-hidden">
      {/* HEADER */}
      <div className="p-6 pb-2 border-b bg-gray-50/50">
        <div className="flex items-center justify-between mb-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={handlePrev}
            className="h-8 w-8 rounded-full hover:bg-white border hover:border-gray-200"
          >
            <ArrowLeft className="w-4 h-4 text-gray-500" />
          </Button>
          <div className="text-center">
            <DialogTitle className="text-xl font-bold tracking-tight">
              Q{quarterNumber} {year} Report
            </DialogTitle>
            <p className="text-xs text-muted-foreground font-medium mt-0.5">
              {rangeLabel}
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleNext}
            className="h-8 w-8 rounded-full hover:bg-white border hover:border-gray-200"
          >
            <ArrowRight className="w-4 h-4 text-gray-500" />
          </Button>
        </div>
      </div>

      <ScrollArea className="flex-1 overflow-y-auto">
        <div className="p-6 space-y-6">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-3 text-gray-400">
              <Loader2 className="w-8 h-8 animate-spin" />
              <span className="text-sm">Analyzing quarter data...</span>
            </div>
          ) : (
            <>
              {/* 1. KEY METRICS GRID */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <Card className="bg-emerald-50 border-emerald-100 shadow-sm">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="p-2 bg-emerald-500 rounded-lg text-white">
                        <DollarSign className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-bold text-emerald-700 uppercase">
                        Revenue
                      </span>
                    </div>
                    <p className="text-xl font-bold text-gray-900">
                      {formatCompactRupiah(summary.revenue)}
                    </p>
                  </CardContent>
                </Card>
                <Card className="bg-blue-50 border-blue-100 shadow-sm">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="p-2 bg-blue-500 rounded-lg text-white">
                        <Trophy className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-bold text-blue-700 uppercase">
                        Deals Won
                      </span>
                    </div>
                    <p className="text-xl font-bold text-gray-900">
                      {summary.deals}
                    </p>
                  </CardContent>
                </Card>
                <Card className="bg-orange-50 border-orange-100 shadow-sm">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="p-2 bg-orange-500 rounded-lg text-white">
                        <TrendingUp className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-bold text-orange-700 uppercase">
                        Avg Size
                      </span>
                    </div>
                    <p className="text-xl font-bold text-gray-900">
                      {formatCompactRupiah(summary.average)}
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* 2. TOP DEALS LIST */}
              <div>
                <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-yellow-500" />
                  Deals Contributions
                </h4>

                {topLeads.length > 0 ? (
                  <div className="space-y-3">
                    {topLeads.map((lead, idx) => (
                      <div
                        key={lead.id}
                        className="flex items-center justify-between p-3 bg-white border border-gray-100 rounded-lg hover:shadow-sm transition-shadow"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 text-gray-600 font-bold text-xs">
                            #{idx + 1}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900 truncate max-w-[150px] sm:max-w-[200px]">
                              {lead.title}
                            </p>
                            <div className="flex items-center gap-1.5 text-xs text-gray-500">
                              <Building2 className="w-3 h-3" />
                              {lead.company}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold text-emerald-600">
                            {formatRupiah(lead.value)}
                          </p>
                          <p className="text-[10px] text-gray-400">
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
                  <div className="p-8 border border-dashed rounded-lg text-center text-sm text-gray-400">
                    No deals closed in this quarter yet.
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </ScrollArea>

      {/* FOOTER */}
      <div className="p-3 bg-gray-50 border-t text-center">
        <p className="text-[10px] text-gray-400">
          Showing deals contributing to Q{quarterNumber} revenue (sorted by
          value).
        </p>
      </div>
    </DialogContent>
  );
}
