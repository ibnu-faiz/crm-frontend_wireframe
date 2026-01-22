"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts";
import { Loader2, HelpCircle } from "lucide-react";
import { SourceChartSkeleton } from "@/components/dashboard/DashboardSkeletons";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface SourceData {
  name: string;
  value: number;
  [key: string]: any;
}

// 1. Update Props
interface LeadSourceChartProps {
  month: number;
  year: number;
  isAllTime: boolean; // <--- Tambah ini
}

const COLORS = [
  "#5A4FB5", // 1. Brand Deep Purple (Paling Gelap)
  "#8B5CF6", // 2. Violet (Vivid)
  "#CAA9FF", // 3. Lavender (Brand Light)
  "#38BDF8", // 4. Sky Blue (Kontras Dingin)
  "#2DD4BF", // 5. Teal (Segar)
  "#F472B6", // 6. Pink (Aksen Manis)
  "#94A3B8", // 7. Slate Gray (Netral/Others)
];

export default function LeadSourceChart({
  month,
  year,
  isAllTime,
}: LeadSourceChartProps) {
  const [data, setData] = useState<SourceData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const token = sessionStorage.getItem("token");
        if (!token) return;

        // 2. Logic URL Pintar
        const queryParams = isAllTime
          ? `?range=all`
          : `?month=${month}&year=${year}`;

        const res = await fetch(
          `${API_URL}/dashboard/leads-source${queryParams}`,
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
  }, [month, year, isAllTime]); // 3. Dependency update

  const isDataEmpty = !loading && data.length === 0;

  const renderCustomizedLabel = ({
    cx,
    cy,
    midAngle,
    innerRadius,
    outerRadius,
    percent,
  }: any) => {
    const RADIAN = Math.PI / 180;
    const radius = outerRadius * 1;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    return (
      <foreignObject x={x - 20} y={y - 12} width={40} height={24}>
        <div className="flex items-center justify-center w-full h-full text-gray-900 font-medium text-xs bg-[#CAA9FF]/10 backdrop-blur-sm border border-[#CAA9FF]/20 shadow-sm rounded-full">
          {`${(percent * 100).toFixed(0)}%`}
        </div>
      </foreignObject>
    );
  };

  if (loading) {
    // Tampilkan kerangka chart saat loading
    return <SourceChartSkeleton />;
  }

  return (
    <Card className="flex flex-col">
      <CardHeader className="justify-center">
        <CardTitle className="text-lg font-bold text-center">
          Lead Source Breakdown
        </CardTitle>
      </CardHeader>

      <CardContent className="justify-center">
        {isDataEmpty ? (
          <div className="h-[250px] flex flex-col items-center justify-center text-gray-400 border-2 border-dashed border-gray-100 rounded-lg bg-gray-50/50">
            <HelpCircle className="w-12 h-12 mb-3 opacity-20" />
            <p className="font-medium text-gray-500">No source data</p>
          </div>
        ) : (
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="45%"
                  innerRadius={40}
                  outerRadius={80}
                  paddingAngle={0}
                  dataKey="value"
                  nameKey="name"
                  label={renderCustomizedLabel}
                  labelLine={false}
                >
                  {data.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                      strokeWidth={1}
                    />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      // payload[0] berisi data dari slice yang di-hover
                      const data = payload[0];
                      const realData = data.payload; // Data asli (name, value)

                      return (
                        <div className="bg-white/95 backdrop-blur-sm p-3 border border-gray-100 shadow-xl rounded-xl text-xs z-50">
                          <div className="flex items-center gap-2">
                            {/* Dot Warna */}

                            {/* Text: "Social Media : 4" */}
                            <span className="text-gray-500 font-medium">
                              {realData.name} :
                            </span>
                            <span className="text-gray-900 font-semibold">
                              {realData.value}
                            </span>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Legend
                  verticalAlign="bottom"
                  align="center"
                  layout="horizontal"
                  iconType="circle"
                  wrapperStyle={{ paddingTop: "10px" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
