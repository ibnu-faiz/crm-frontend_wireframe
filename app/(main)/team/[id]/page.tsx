"use client";

import { useState, use } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import {
  ChevronLeft,
  ChevronRight,
  Mail,
  Calendar,
  Edit,
  Trash2,
  User,
  Briefcase,
  Loader2,
  BarChart3,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";
import EditTeamModal from "@/components/team/EditTeamModal";
import DeleteConfirmDialog from "@/components/team/DeleteConfirmDialog";
import useSWR from "swr";
import { fetcher } from "@/lib/fetcher";
import { TeamMember, UserStatus, UserRole } from "@/lib/types";
import { toast } from "sonner";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const leadTabStyle = `
  flex-1 h-full 
  flex items-center justify-center gap-2
  text-sm font-medium
  transition-all
  cursor-pointer
  
  /* RESET DEFAULT */
  !ring-0 !ring-offset-0 !outline-none 
  focus:!ring-0 focus:!ring-offset-0 focus:!outline-none 
  rounded-none !shadow-none !bg-transparent 
  
  /* BORDER LOGIC */
  border-b-2 
  border-transparent 
  data-[state=active]:border-gray-900 
  
  /* COLOR */
  text-gray-500 
  data-[state=active]:text-gray-900 
  data-[state=active]:font-semibold
  
  /* HOVER */
  hover:text-gray-900
  hover:bg-gray-50

  /* --- PERBAIKAN UTAMA DI SINI --- */
  /* Agar garis hitam "turun" sedikit dan menutupi garis abu-abu parent */
  -mb-[2px]
`;

const statusColors: Record<string, string> = {
  [UserStatus.ACTIVE]: "bg-emerald-600 hover:bg-emerald-700 text-white",
  [UserStatus.INACTIVE]: "bg-gray-600 hover:bg-gray-700 text-white",
  [UserStatus.ONBOARDING]: "bg-blue-600 hover:bg-blue-700 text-white",
  [UserStatus.ON_LEAVE]: "bg-amber-600 hover:bg-amber-700 text-white",
};

const statusLabels: Record<string, string> = {
  [UserStatus.ACTIVE]: "Active",
  [UserStatus.INACTIVE]: "Inactive",
  [UserStatus.ONBOARDING]: "Onboarding",
  [UserStatus.ON_LEAVE]: "On Leave",
};

export default function TeamDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const resolvedParams = use(params);
  const { id } = resolvedParams;

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  // --- 1. STATE UNTUK CHART DATE RANGE ---
  // Default: Mulai dari Januari tahun ini
  const [chartStartDate, setChartStartDate] = useState(
    new Date(new Date().getFullYear(), 0, 1)
  );

  // Ambil data member
  const {
    data: member,
    error,
    isLoading,
    mutate,
  } = useSWR<TeamMember>(id ? `${API_URL}/team/${id}` : null, fetcher);

  const handleBack = () => {
    router.push("/team");
  };

  const handleDelete = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_URL}/team/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error);
      }
      toast.success("Anggota tim telah dihapus.");
      setIsDeleteDialogOpen(false);
      router.push("/team");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal menghapus");
    }
  };

  // HANDLER NAVIGASI CHART (GESER BULAN)
  const handlePrevMonth = () => {
    const newDate = new Date(chartStartDate);
    newDate.setMonth(newDate.getMonth() - 1);
    setChartStartDate(newDate);
  };

  const handleNextMonth = () => {
    const newDate = new Date(chartStartDate);
    newDate.setMonth(newDate.getMonth() + 1);
    setChartStartDate(newDate);
  };

  if (isLoading)
    return (
      <div className="p-6 flex justify-center items-center h-screen">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  if (error || !member)
    return <div className="p-6">Gagal memuat data anggota tim.</div>;

  const skillsArray =
    typeof member.skills === "string"
      ? JSON.parse(member.skills)
      : Array.isArray(member.skills)
      ? member.skills
      : [];

  const isSales = member.role === UserRole.SALES;

  // SAFE ACCESS: Buat variabel aman untuk leads
  const safeLeads = member.assignedLeads || [];

  return (
    <div className="p-6">
      {/* Back Button */}
      <div className="flex items-center gap-3 mb-4">
        <Button
          variant="outline"
          size="icon"
          onClick={handleBack}
          className="rounded-full"
        >
          <ChevronLeft className="w-5 h-5" />
        </Button>
        <span className="text-sm font-medium text-gray-900">Back to Team</span>
      </div>

      {/* Profile Card & Tabs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {/* Left: Profile Info */}
        <Card className="py-0">
          <CardContent className="p-6">
            <div className="flex flex-col items-center text-center">
              <Avatar className="w-24 h-24 border-4 border-white shadow-xl ring-1 ring-gray-100 mb-5 mt-5">
                <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white text-2xl font-bold">
                  {member.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </AvatarFallback>
              </Avatar>
              <h3 className="text-lg font-bold text-gray-900 mb-1">
                {member.name}
              </h3>
              <p className="text-sm text-gray-500 mb-3">{member.role}</p>
              <div className="flex items-center gap-2 mb-6">
                <Badge className="bg-gray-600">
                  {member.department || "N/A"}
                </Badge>
                <Badge className={statusColors[member.status] || "bg-gray-400"}>
                  {statusLabels[member.status]}
                </Badge>
              </div>
              <div className="w-full space-y-3 text-left mb-6">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Mail className="w-4 h-4" />
                  <span>{member.email}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Calendar className="w-4 h-4" />
                  <span>
                    Joined at{" "}
                    {new Date(
                      member.joinedAt || member.createdAt
                    ).toLocaleDateString("en-US", { dateStyle: "medium" })}
                  </span>
                </div>
              </div>
              <div className="flex gap-2 w-full">
                <Button
                  variant="outline"
                  className="flex-1 gap-2"
                  onClick={() => setIsEditModalOpen(true)}
                >
                  <Edit className="w-4 h-4" />
                  Edit
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 gap-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                  onClick={() => setIsDeleteDialogOpen(true)}
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Right: Tabs Content */}
        <div className="lg:col-span-2">
          <Card className="py-0 overflow-hidden">
            <Tabs defaultValue="overview" className="w-full">
              <div className="w-full border-b-2 h-15 border-gray-200 bg-white">
                <TabsList className="flex w-full h-full p-0 bg-transparent justify-start items-end">
                  <TabsTrigger
                    value="overview"
                    className={leadTabStyle}
                  >
                    <User className="w-4 h-4 mr-2" />
                    Overview
                  </TabsTrigger>
                  <TabsTrigger
                    value="deals"
                    className={leadTabStyle}
                  >
                    <Briefcase className="w-4 h-4 mr-2" />
                    Deals
                    <Badge variant="secondary" className="ml-2">
                      {/* FIX: Gunakan safe access ?. */}
                      {member.assignedLeads?.length || 0}
                    </Badge>
                  </TabsTrigger>
                  <TabsTrigger
                    value="performance"
                    className={leadTabStyle}
                  >
                    <BarChart3 className="w-4 h-4 mr-2" />
                    Performance
                  </TabsTrigger>
                </TabsList>
              </div>

              {/* Overview Tab */}
              <TabsContent value="overview" className="p-6">
                <div className="space-y-6">
                  <div>
                    <h2 className="font-semibold text-lg mb-4">About</h2>
                    <div className="space-y-4">
                      {/* Bio */}
                      <div>
                        <h4 className="text-sm font-semibold text-gray-900 mb-1">
                          Bio
                        </h4>
                        <p className="text-gray-700">
                          {member.bio || "No bio provided."}
                        </p>
                      </div>

                      {/* Skills */}
                      <div>
                        <h4 className="text-sm font-semibold text-gray-900 mb-2">
                          Skills
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {skillsArray.length > 0 ? (
                            skillsArray.map((skill: string) => (
                              <Badge
                                key={skill}
                                variant="secondary"
                                className="px-3 py-1"
                              >
                                {skill}
                              </Badge>
                            ))
                          ) : (
                            <p className="text-sm text-gray-900">
                              No skills added.
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Reports To */}
                      <div>
                        <h4 className="text-sm font-semibold text-gray-900 mb-1">
                          Reports To
                        </h4>
                        <p className="text-gray-700">
                          {member.reportsTo?.name || "No manager assigned"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* Deals Tab */}
              <TabsContent value="deals" className="p-6">
                {isSales ? (
                  <div>
                    <h2 className="font-semibold text-lg mb-4">
                      Assigned Leads
                    </h2>

                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 max-h-80 overflow-y-auto">
                      {/* FIX: Gunakan safeLeads yang sudah didefinisikan */}
                      {safeLeads.length > 0 ? (
                        <ul className="space-y-2">
                          {safeLeads.map((lead: any) => (
                            <li
                              key={lead.id}
                              className="flex items-center justify-between bg-white p-3 rounded-md border border-gray-100 hover:shadow-sm transition-shadow"
                            >
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-900 truncate">
                                  {lead.title}
                                </p>
                                <p className="text-xs text-gray-500 truncate">
                                  {lead.company || "No Company"}
                                </p>
                              </div>

                              <Badge
                                variant="outline"
                                className="text-xs ml-3 flex-shrink-0"
                              >
                                {lead.status.replace("_", " ")}
                              </Badge>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <div className="text-center py-8">
                          <p className="text-sm text-gray-400">
                            No leads assigned yet.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <p className="text-gray-500">
                      No deals information available.
                    </p>
                  </div>
                )}
              </TabsContent>

              {/* Performance Tab */}
              <TabsContent value="performance" className="p-6">
                <div className="space-y-6">
                  <div>
                    <h2 className="font-semibold text-lg mb-4">Performance</h2>
                    </div>
                    </div>
                {/* FIX: Cek safeLeads.length > 0 */}
                {isSales && safeLeads.length > 0 ? (
                  (() => {
                    // Helper Format Rupiah
                    const formatIDR = (val: number) =>
                      new Intl.NumberFormat("id-ID", {
                        style: "currency",
                        currency: "IDR",
                        maximumFractionDigits: 0,
                      }).format(val);

                    const formatAxisIDR = (val: number) => {
                      if (val === 0) return "0";
                      if (val >= 1000000000)
                        return (val / 1000000000).toFixed(1) + "M";
                      if (val >= 1000000)
                        return (val / 1000000).toFixed(0) + "jt";
                      return val.toString();
                    };

                    // --- LOGIC GENERATE DATA ---
                    const chartData = Array.from({ length: 12 }).map((_, i) => {
                      const currentPointer = new Date(chartStartDate);
                      currentPointer.setMonth(chartStartDate.getMonth() + i);

                      const pMonth = currentPointer.getMonth();
                      const pYear = currentPointer.getFullYear();

                      const label = currentPointer.toLocaleString("default", {
                        month: "short",
                        year: "2-digit",
                      });

                      const dataPoint = {
                        name: label,
                        Won: 0,
                        WonVal: 0,
                        Lost: 0,
                        LostVal: 0,
                        InProgress: 0,
                        InProgressVal: 0,
                        TotalVal: 0,
                      };

                      // FIX: Gunakan safeLeads.forEach agar tidak error
                      safeLeads.forEach((lead: any) => {
                        // Pastikan createdAt ada sebelum akses
                        if (!lead.createdAt) return;
                        
                        const leadDate = new Date(lead.createdAt);
                        if (
                          leadDate.getMonth() === pMonth &&
                          leadDate.getFullYear() === pYear
                        ) {
                          const val = Number(lead.value) || 0;
                          dataPoint.TotalVal += val;

                          if (lead.status === "WON") {
                            dataPoint.Won += 1;
                            dataPoint.WonVal += val;
                          } else if (lead.status === "LOST") {
                            dataPoint.Lost += 1;
                            dataPoint.LostVal += val;
                          } else {
                            dataPoint.InProgress += 1;
                            dataPoint.InProgressVal += val;
                          }
                        }
                      });
                      return dataPoint;
                    });

                    // Tooltip
                    const ValueTooltip = ({ active, payload, label }: any) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-white p-3 border border-gray-100 shadow-lg rounded-lg text-xs z-50">
                            <p className="font-bold text-gray-700 mb-2">
                              {label}
                            </p>
                            {payload.map((entry: any, index: number) => (
                              <div
                                key={index}
                                className="flex items-center gap-2 mb-1"
                              >
                                <div
                                  className="w-2 h-2 rounded-full"
                                  style={{ backgroundColor: entry.color }}
                                />
                                <span className="text-gray-500 w-24">
                                  {entry.name}:
                                </span>
                                <span className="font-semibold">
                                  {formatIDR(entry.value)}
                                </span>
                              </div>
                            ))}
                          </div>
                        );
                      }
                      return null;
                    };

                    const rangeLabel = `${chartData[0].name} - ${chartData[11].name}`;

                    return (
                      <div className="space-y-8">
                        {/* CHART 1: VOLUME */}
                        <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm">
                          <div className="flex items-center justify-between mb-6">
                            <div>
                              <h4 className="text-sm font-semibold text-gray-700">
                                Lead Volume
                              </h4>
                              <p className="text-xs text-gray-400 mt-1">
                                Period: {rangeLabel}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8"
                                onClick={handlePrevMonth}
                              >
                                <ChevronLeft className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8"
                                onClick={handleNextMonth}
                              >
                                <ChevronRight className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                          <div className="h-64 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                              <BarChart
                                data={chartData}
                                margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                              >
                                <CartesianGrid
                                  strokeDasharray="3 3"
                                  vertical={false}
                                  stroke="#f3f4f6"
                                />
                                <XAxis
                                  dataKey="name"
                                  axisLine={false}
                                  tickLine={false}
                                  tick={{ fontSize: 11, fill: "#9ca3af" }}
                                  dy={10}
                                />
                                <YAxis
                                  axisLine={false}
                                  tickLine={false}
                                  tick={{ fontSize: 12, fill: "#9ca3af" }}
                                  allowDecimals={false}
                                />
                                <RechartsTooltip
                                  cursor={{ fill: "#f9fafb" }}
                                  contentStyle={{
                                    borderRadius: "8px",
                                    border: "none",
                                  }}
                                />
                                <Legend
                                  iconType="circle"
                                  wrapperStyle={{ paddingTop: "20px" }}
                                />
                                <Bar
                                  name="Won"
                                  dataKey="Won"
                                  stackId="a"
                                  fill="#22c55e"
                                  radius={[0, 0, 0, 0]}
                                  barSize={20}
                                />
                                <Bar
                                  name="In Progress"
                                  dataKey="InProgress"
                                  stackId="a"
                                  fill="#3b82f6"
                                  barSize={20}
                                />
                                <Bar
                                  name="Lost"
                                  dataKey="Lost"
                                  stackId="a"
                                  fill="#ef4444"
                                  radius={[0, 0, 0, 0]}
                                  barSize={20}
                                />
                              </BarChart>
                            </ResponsiveContainer>
                          </div>
                        </div>

                        {/* CHART 2: REVENUE */}
                        <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm">
                          <div className="flex items-center justify-between mb-6">
                            <div>
                              <h4 className="text-sm font-semibold text-gray-700">
                                Revenue Trend
                              </h4>
                              <p className="text-xs text-gray-400 mt-1">
                                Period: {rangeLabel}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8"
                                onClick={handlePrevMonth}
                              >
                                <ChevronLeft className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8"
                                onClick={handleNextMonth}
                              >
                                <ChevronRight className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                          <div className="h-64 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                              <LineChart
                                data={chartData}
                                margin={{ top: 10, right: 30, left: 10, bottom: 0 }}
                              >
                                <CartesianGrid
                                  strokeDasharray="3 3"
                                  vertical={false}
                                  stroke="#f3f4f6"
                                />
                                <XAxis
                                  dataKey="name"
                                  axisLine={false}
                                  tickLine={false}
                                  tick={{ fontSize: 11, fill: "#9ca3af" }}
                                  dy={10}
                                />
                                <YAxis
                                  axisLine={false}
                                  tickLine={false}
                                  tick={{ fontSize: 12, fill: "#9ca3af" }}
                                  tickFormatter={formatAxisIDR}
                                />
                                <RechartsTooltip content={<ValueTooltip />} />
                                <Legend
                                  iconType="circle"
                                  wrapperStyle={{ paddingTop: "20px" }}
                                />

                                <Line
                                  type="monotone"
                                  dataKey="TotalVal"
                                  name="Total Estimation"
                                  stroke="#94a3b8"
                                  strokeWidth={2}
                                  strokeDasharray="5 5"
                                  dot={false}
                                />
                                <Line
                                  type="monotone"
                                  dataKey="WonVal"
                                  name="Won Revenue"
                                  stroke="#22c55e"
                                  strokeWidth={3}
                                  dot={{ r: 4, strokeWidth: 2, fill: "#fff" }}
                                  activeDot={{ r: 6 }}
                                />
                                <Line
                                  type="monotone"
                                  dataKey="LostVal"
                                  name="Lost Opportunity"
                                  stroke="#ef4444"
                                  strokeWidth={2}
                                  dot={{ r: 4, strokeWidth: 2, fill: "#fff" }}
                                />
                              </LineChart>
                            </ResponsiveContainer>
                          </div>
                        </div>
                      </div>
                    );
                  })()
                ) : (
                  <div className="text-center py-12">
                    <p className="text-gray-500">
                      Not enough data for performance chart.
                    </p>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </Card>
        </div>
      </div>

      {/* Edit Modal */}
      <EditTeamModal
        open={isEditModalOpen}
        onOpenChange={setIsEditModalOpen}
        member={member}
        onTeamUpdated={mutate}
      />

      {/* Delete Confirmation */}
      <DeleteConfirmDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={handleDelete}
        memberName={member?.name || "Team Member"}
      />
    </div>
  );
}