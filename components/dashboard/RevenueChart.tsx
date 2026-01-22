"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Wallet } from "lucide-react";
import { ChartSkeleton } from "@/components/dashboard/DashboardSkeletons";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface RevenueData {
  month: string;
  estimation: number;
  realisation: number;
}

// 1. Definisikan Props (Hanya butuh Year)
interface RevenueChartProps {
  year: number;
}

export default function RevenueChart({ year }: RevenueChartProps) {
  const [data, setData] = useState<RevenueData[]>([]);
  const [loading, setLoading] = useState(true);

  // 2. Fetch Data saat Tahun berubah
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true); // Reset loading saat ganti tahun
        const token = sessionStorage.getItem("token");
        if (!token) return;

        // 3. Masukkan parameter year ke URL
        const res = await fetch(
          `${API_URL}/dashboard/revenue-chart?year=${year}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (!res.ok) throw new Error("Failed");
        const jsonData = await res.json();
        setData(jsonData);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [year]); // <- Dependency Array: Re-run kalau tahun berubah

  // Logic Cek Kosong
  const isDataEmpty =
    !loading &&
    data.every((item) => item.estimation === 0 && item.realisation === 0);

  // Formatter Uang
  const formatCurrency = (value: number) => {
    if (value >= 1000000000) return `Rp ${(value / 1000000000).toFixed(1)}M`;
    if (value >= 1000000) return `Rp ${(value / 1000000).toFixed(0)}jt`;
    return `Rp ${value.toLocaleString("id-ID")}`;
  };

  const formatTooltip = (value: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(value);
  };

  if (loading) {
    // Tampilkan kerangka chart saat loading
    return <ChartSkeleton />;
  }

  return (
    <Card className="bg-white hover:shadow-md transition-shadow">
      <CardHeader className="pb-4 text-center">
        <CardTitle className="text-lg font-bold text-black">
          Estimation Revenue
        </CardTitle>
        {/* 4. Subtitle Dinamis */}
        <p className="text-sm text-gray-500">
          Realisation vs Potential in {year}
        </p>
      </CardHeader>
      <CardContent>
        {isDataEmpty ? (
          // --- TAMPILAN KOSONG ---
          <div className="h-[350px] flex flex-col items-center justify-center text-gray-400 border-2 border-dashed border-gray-100 rounded-lg bg-gray-50/50">
            <Wallet className="w-12 h-12 mb-3 opacity-20" />
            <p className="font-medium text-gray-500">
              No revenue data for {year}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Close deals to see revenue insights
            </p>
          </div>
        ) : (
          // --- TAMPILAN CHART ---
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  {/* GRADIENT 1: ESTIMATION (Potential) -> Tetap UNGU (#5A4FB5) */}
                  <linearGradient
                    id="colorEstimation"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#5A4FB5" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#5A4FB5" stopOpacity={0} />
                  </linearGradient>

                  {/* GRADIENT 2: REALISATION (Won) -> HIJAU PEKAT (#16a34a) */}
                  {/* Menggunakan Green-600 dari Tailwind yg lebih enak dibaca */}
                  <linearGradient
                    id="colorRealisation"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#16a34a" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#16a34a" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E5E7EB"
                />

                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#6B7280", fontSize: 12 }}
                  dy={10}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#6B7280", fontSize: 12 }}
                  tickFormatter={formatCurrency}
                />

                <Tooltip
                  formatter={(value: number, name: string) => [
                    formatTooltip(value),
                    name,
                  ]}
                  // 2. STYLING HITAM
                  contentStyle={{
                    backgroundColor: "#fff", // Warna Hitam (Gray-900)
                    border: "none", // Border abu gelap tipis (opsional)
                    borderRadius: "8px",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                  }}
                  // 3. WARNA TEKS
                  itemStyle={{ color: "#000000" }} 
                  labelStyle={{ color: "#000000", marginBottom: "0.25rem" }} 
                />

                <Legend
                  wrapperStyle={{ paddingTop: "20px" }}
                  iconType="circle"
                />

                {/* AREA 1: Estimation -> Garis Ungu */}
                <Area
                  type="monotone"
                  dataKey="estimation"
                  stroke="#5A4FB5"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorEstimation)"
                  name="Estimation (Potential)"
                />

                {/* AREA 2: Realisation -> Garis Hijau Pekat */}
                <Area
                  type="monotone"
                  dataKey="realisation"
                  stroke="#16a34a" // Ganti stroke jadi Hijau Pekat
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorRealisation)"
                  name="Realisation (Won)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
