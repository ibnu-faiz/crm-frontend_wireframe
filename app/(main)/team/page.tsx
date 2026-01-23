"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search } from "lucide-react";
import useSWR from "swr";
import { fetcher } from "@/lib/fetcher";
import { TeamMember, UserStatus } from "@/lib/types";

// Import Component & Skeleton
import TeamCard from "@/components/team/TeamCard";
import AddTeamModal from "@/components/team/AddTeamModal";
import { TeamPageSkeleton } from "@/components/team/TeamSkeletons";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function TeamPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<UserStatus | "all">(
    UserStatus.ACTIVE,
  );
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  // Helper boolean untuk cek status aktif
  const isActive = isFocused || searchQuery.length > 0;

  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    // Ambil data user dari sessionStorage
    const userStr = sessionStorage.getItem("user");
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        // Cek apakah role-nya ADMIN
        setIsAdmin(user.role === "ADMIN");
      } catch (e) {
        console.error("Error reading user role", e);
      }
    }
  }, []);

  // Fetch Data
  const {
    data: teamMembers,
    error,
    isLoading,
    mutate,
  } = useSWR<TeamMember[]>(`${API_URL}/team`, fetcher);

  // Hitung status
  const statusFilters = [
    { label: "Active", value: UserStatus.ACTIVE },
    { label: "Inactive", value: UserStatus.INACTIVE },
    { label: "Onboarding", value: UserStatus.ONBOARDING },
    { label: "On Leave", value: UserStatus.ON_LEAVE },
  ];

  const getStatusCount = (status: UserStatus) => {
    return teamMembers?.filter((m) => m.status === status).length || 0;
  };

  // Filter Logic
  const filteredMembers = teamMembers?.filter((member) => {
    const matchesSearch =
      member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      activeFilter === "all" || member.status === activeFilter;
    return matchesSearch && matchesStatus;
  });

  if (error)
    return <div className="p-6 text-red-500">Failed to load team data</div>;

  // 👇👇 LOADER DISINI (EARLY RETURN SKELETON) 👇👇
  if (isLoading) return <TeamPageSkeleton />;

  // 👇👇 KONTEN UTAMA (Hanya dirender jika tidak loading) 👇👇
  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Team Management</h1>
          <div className="flex items-center gap-4 mt-2">
            {statusFilters.map((filter) => (
              <button
                key={filter.value}
                onClick={() => setActiveFilter(filter.value)}
                className={`text-sm ${
                  activeFilter === filter.value
                    ? "text-gray-900 font-semibold"
                    : "text-gray-500"
                }`}
              >
                ● {filter.label} {getStatusCount(filter.value)}
              </button>
            ))}
            <button
              onClick={() => setActiveFilter("all")}
              className={`text-sm ${
                activeFilter === "all"
                  ? "text-gray-900 font-semibold"
                  : "text-gray-500"
              }`}
            >
              ● All {teamMembers?.length || 0}
            </button>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative w-60">
            {isActive && (
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#CAA9FF] stroke-[2.5] animate-in fade-in duration-200" />
            )}
            <Input
              type="text"
              placeholder="Search team"
              className={`pr-8 h-9 text-sm rounded-full transition-all duration-200 outline-none focus-visible:ring-0 
          ${
            isActive
              ? "pl-9 bg-white border-2 !border-[#CAA9FF] placeholder:text-gray-400 text-gray-900"
              : "pl-4 bg-[#5A4FB5]/5 border border-[#5A4FB5]/20 backdrop-blur-md placeholder:text-gray-400 text-gray-900"
          }
        `}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => {
                setIsFocused(true);
                if (searchQuery.length >= 2) setIsOpen(true);
              }}
              onBlur={() => {
                setTimeout(() => setIsFocused(false), 100);
              }}
            />
          </div>
          <Button
            variant="brand"
            className="gap-2"
            onClick={() => setIsAddModalOpen(true)}
            disabled={!isAdmin} // 👈 Logika Disable: Jika bukan Admin, matikan tombol
            title={!isAdmin ? "Only Admin can add Team" : ""} // (Opsional) Tooltip saat hover
          >
            <Plus className="w-4 h-4" />
            Add Team
          </Button>
        </div>
      </div>

      {/* Team Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-3">
        {filteredMembers?.map((member) => (
          <TeamCard key={member.id} member={member} onTeamUpdated={mutate} />
        ))}
        {filteredMembers?.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center py-16 text-gray-500 bg-gray-50/50 rounded-xl border border-dashed border-gray-200">
            <p>No team members found.</p>
          </div>
        )}
      </div>

      {/* Add Team Modal */}
      <AddTeamModal
        open={isAddModalOpen}
        onOpenChange={setIsAddModalOpen}
        onTeamAdded={mutate}
      />
    </div>
  );
}
