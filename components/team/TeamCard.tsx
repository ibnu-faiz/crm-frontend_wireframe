"use client";

import { JSX, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal } from "lucide-react";
import {
  BriefcaseIcon,
  EnvelopeIcon,
  PlayIcon,
  PauseIcon,
  RocketLaunchIcon,
} from "@heroicons/react/24/solid";
import { TeamMember, UserStatus } from "@/lib/types";
import { toast } from "sonner";
import DeleteConfirmDialog from "@/components/team/DeleteConfirmDialog";
import EditTeamModal from "@/components/team/EditTeamModal";
import { Button } from "@/components/ui/button";

interface TeamCardProps {
  member: TeamMember;
  onTeamUpdated: () => void;
}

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

const statusIcons: Record<string, JSX.Element> = {
  [UserStatus.ACTIVE]: <PlayIcon className="w-3 h-3 mr-1 inline-block" />,
  [UserStatus.INACTIVE]: <PauseIcon className="w-3 h-3 mr-1 inline-block" />,
  [UserStatus.ONBOARDING]: (
    <RocketLaunchIcon className="w-3 h-3 mr-1 inline-block" />
  ),
  [UserStatus.ON_LEAVE]: (
    <BriefcaseIcon className="w-3 h-3 mr-1 inline-block" />
  ),
};

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function TeamCard({ member, onTeamUpdated }: TeamCardProps) {
  const router = useRouter();

  // State lokal untuk modal
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const handleViewDetails = () => {
    router.push(`/team/${member.id}`);
  };

  const handleDelete = async () => {
    try {
      const token = sessionStorage.getItem("token");
      const res = await fetch(`${API_URL}/team/${member.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error);
      }
      toast.success(
        <span className="text-sm text-gray-600">
          <span className="font-bold text-gray-950">Notification : </span>
          <span className="font-normal">Team member deleted successfully.</span>
        </span>,
      );
      setIsDeleteDialogOpen(false);

      // Refresh list di parent
      onTeamUpdated();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to delete member";

      // 👇 FORMAT ERROR (Small Custom)
      toast.error(
        <span className="text-sm text-gray-600">
          <span className="font-bold text-gray-950">Notification : </span>
          <span className="font-normal">{msg}</span>
        </span>,
      );
    }
  };

  return (
    <>
      <Card className="hover:shadow-md transition-shadow w-full max-w-[350px] mx-auto pt-0 pb-2">
        <CardContent className="p-3">
          {/* PERUBAHAN: Ganti items-start jadi items-center */}
          <div className="flex items-center justify-between mb-3">
            <Badge
              className={`${statusColors[member.status]} font-medium w-fit px-1.5 flex items-center`}
            >
              {statusIcons[member.status]}
              {statusLabels[member.status]}
            </Badge>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="brandGhost" size="icon">
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={handleViewDetails}>
                  View Details
                </DropdownMenuItem>
                {/* Buka Modal Edit Lokal */}
                <DropdownMenuItem onClick={() => setIsEditModalOpen(true)}>
                  Edit
                </DropdownMenuItem>
                {/* Buka Modal Delete Lokal */}
                <DropdownMenuItem
                  onClick={() => setIsDeleteDialogOpen(true)}
                  className="text-red-500 focus:text-red-600 focus:bg-red-50"
                >
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="flex flex-col items-center mb-3">
            <div className="relative">
              <Avatar className="w-24 h-24 border-3 border-[#5A4FB5]/20 shadow-xl">
                <AvatarImage
                  src={member.avatar || undefined}
                  className="object-cover"
                />
                <AvatarFallback
                  variant="brandSoft"
                  className="text-3xl font-bold"
                  name={member.name}
                />
              </Avatar>
            </div>

            <h3
              className="font-bold text-gray-900 text-center mt-3 w-full px-2 truncate"
              title={member.name} // Opsional: Biar pas di-hover muncul nama lengkapnya
            >
              {member.name}
            </h3>
            <p className="text-sm text-gray-800">{member.role}</p>
          </div>

          <div className="space-y-2 text-sm bg-[#CAA9FF]/10 rounded-lg border p-3">
            <div className="flex items-center gap-2 text-gray-800">
              <EnvelopeIcon className="w-4 h-4 text-[#5A4FB5] shrink-0" />
              <span className="truncate">{member.email}</span>
            </div>
            <div className="flex items-center gap-2 text-gray-800">
              <BriefcaseIcon className="w-4 h-4 text-[#5A4FB5] shrink-0" />
              <span>{member.department || "No Department"}</span>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-gray-200 flex items-center justify-between text-xs text-gray-500">
            <span>
              Joined at{" "}
              {/* Bungkus tanggal di dalam span baru dan beri class font-semibold */}
              <span className="font-semibold text-gray-900">
                {new Date(
                  member.joinedAt || member.createdAt,
                ).toLocaleDateString(
                  "en-GB", // Saran: Gunakan "en-GB" karena "en-UK" bukan standar resmi, atau "id-ID" untuk format Indo
                  { dateStyle: "medium" },
                )}
              </span>
            </span>
            <button
              onClick={handleViewDetails}
              className="text-gray-600 hover:text-gray-900 hover:font-semibold"
            >
              View Details →
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Modal-modal ditaruh di sini (di luar CardContent agar rapi, tapi di dalam komponen) */}

      <EditTeamModal
        open={isEditModalOpen}
        onOpenChange={setIsEditModalOpen}
        member={member}
        onTeamUpdated={onTeamUpdated}
      />

      <DeleteConfirmDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={handleDelete}
        memberName={member.name}
      />
    </>
  );
}
