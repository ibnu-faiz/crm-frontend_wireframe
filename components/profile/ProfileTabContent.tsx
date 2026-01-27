"use client";

import { useState, useEffect, FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Edit2, Save, Loader2, Plus, X } from "lucide-react";
import { UserIcon, BuildingOfficeIcon } from "@heroicons/react/24/outline";
import { toast } from "sonner";
import { TeamMember } from "@/lib/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const formatToDate = (isoString?: string | null) => {
  if (!isoString) return "";
  return new Date(isoString).toLocaleDateString("en-UK", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

interface Props {
  user: TeamMember;
  mutate: () => void;
}

export default function ProfileTabContent({ user, mutate }: Props) {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  // State Form
  const [name, setName] = useState(user.name || "");
  const [phone, setPhone] = useState(user.phone || "");
  const [location, setLocation] = useState(user.location || "");
  const [bio, setBio] = useState(user.bio || "");
  const [department, setDepartment] = useState(user.department || "");
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState("");

  const activeStyle = !isEditing
    ? "bg-white text-gray-900 border-gray-200 pointer-events-none"
    : "bg-white text-gray-900 border-gray-200";

  const systemStyle = !isEditing
    ? "bg-white text-gray-900 border-gray-200 pointer-events-none" // Pas Idle: Sama kaya field biasa
    : "bg-gray-100 text-gray-500 border-gray-200 pointer-events-none"; // Pas Edit: Jadi Abu (Tanda dikunci)

  const resetForm = () => {
    setName(user.name || "");
    setPhone(user.phone || "");
    setLocation(user.location || "");
    setBio(user.bio || "");
    setDepartment(user.department || "");

    let skillsArray: string[] = [];
    if (typeof user.skills === "string") {
      try {
        skillsArray = JSON.parse(user.skills);
      } catch {
        skillsArray = [];
      }
    } else if (Array.isArray(user.skills)) {
      skillsArray = user.skills;
    }
    setSkills(skillsArray);
  };

  useEffect(() => {
    resetForm();
  }, [user]);

  const handleCancel = () => {
    resetForm();
    setIsEditing(false);
    setSkillInput("");
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = sessionStorage.getItem("token");
      const res = await fetch(`${API_URL}/auth/profile`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name,
          phone,
          location,
          bio,
          skills,
          department,
        }),
      });

      if (!res.ok) throw new Error("Failed update");

      toast.success(
        <span className="text-sm text-gray-600">
          <span className="font-bold text-gray-950">Notification : </span>
          <span className="font-normal">Profile updated successfully.</span>
        </span>,
      );
      mutate();
      setIsEditing(false);
    } catch (err) {
      toast.error(
        <span className="text-sm text-gray-600">
          <span className="font-bold text-gray-950">Notification : </span>
          <span className="font-normal">Failed to update profile.</span>
        </span>,
      );
    } finally {
      setLoading(false);
    }
  };

  const addSkill = () => {
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()]);
      setSkillInput("");
    }
  };

  const removeSkill = (s: string) => setSkills(skills.filter((i) => i !== s));

  const formatLeadStatus = (status: string) => {
    const statusMap: Record<string, string> = {
      LEAD_IN: "New Lead",
      CONTACT_MADE: "Contact Made",
      NEED_IDENTIFIED: "Needs Identified",
      PROPOSAL_MADE: "Proposal Sent",
      NEGOTIATION: "Negotiation",
      CONTRACT_SEND: "Contract Sent",
      WON: "Closed Won",
      LOST: "Closed Lost",
    };

    return (
      statusMap[status] ||
      status
        .replace(/_/g, " ")
        .toLowerCase()
        .replace(/\b\w/g, (l) => l.toUpperCase())
    );
  };

  return (
    <div>
      {/* Header Edit Button */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h3 className="text-lg font-bold text-gray-900">
            Personal Information
          </h3>
          <p className="text-sm text-gray-500">
            Update your personal details here.
          </p>
        </div>
        <div>
          {!isEditing ? (
            <Button
              onClick={() => setIsEditing(true)}
              variant="brandInverse"
              size="sm"
              className="gap-2"
            >
              <Edit2 className="w-3 h-3" /> Edit
            </Button>
          ) : (
            <Button onClick={handleCancel} variant="brandInverse" size="sm">
              Cancel
            </Button>
          )}
        </div>
      </div>

      <form onSubmit={handleSave}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-8 gap-y-6">
          {/* Basic Info */}
          <div className="space-y-6">
            <div className="flex items-center gap-2 pb-2 border-b border-gray-300">
              <UserIcon className="w-5 h-5 text-gray-900" />
              <h4 className="font-semibold text-gray-900">Basic Details</h4>
            </div>
            <div className="space-y-4">
              <div className="grid gap-1.5">
                <Label className="text-gray-900">Fullname</Label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  readOnly={!isEditing}
                  className={activeStyle}
                />
              </div>

              <div className="grid gap-1.5">
                <Label className="text-gray-900">Email</Label>
                {/* System Field: Putih pas View, Abu pas Edit */}
                <Input value={user.email} readOnly className={systemStyle} />
              </div>

              <div className="grid gap-1.5">
                <Label className="text-gray-900">Phone</Label>
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  readOnly={!isEditing}
                  className={activeStyle}
                />
              </div>

              <div className="grid gap-1.5">
                <Label className="text-gray-900">Location</Label>
                <Input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  readOnly={!isEditing}
                  className={activeStyle}
                />
              </div>

              <div className="grid gap-1.5">
                <Label className="text-gray-900">Bio</Label>
                <Textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  readOnly={!isEditing}
                  rows={4}
                  className={`resize-none ${activeStyle}`}
                />
              </div>
            </div>
          </div>

          {/* Work Info */}
          <div className="space-y-6">
            <div className="flex items-center gap-2 pb-2 border-b border-gray-300">
              <BuildingOfficeIcon className="w-5 h-5 text-gray-900" />
              <h4 className="font-semibold text-gray-900">Work Details</h4>
            </div>
            <div className="space-y-4">
              <div className="grid gap-1.5">
                <Label className="text-gray-900">Department</Label>
                <Input
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  readOnly={!isEditing}
                  className={activeStyle}
                />
              </div>

              <div className="grid gap-1.5">
                <Label className="text-gray-900">Role</Label>
                {/* System Field: Putih pas View, Abu pas Edit */}
                <Input value={user.role} readOnly className={systemStyle} />
              </div>

              <div className="grid gap-1.5">
                <Label className="text-gray-900">Joined Date</Label>
                {/* System Field: Putih pas View, Abu pas Edit */}
                <Input
                  type="text"
                  value={formatToDate(user.joinedAt || user.createdAt)}
                  readOnly
                  className={systemStyle}
                />
              </div>

              <div className="grid gap-1.5">
                <Label className="text-gray-900">Skills</Label>
                <div
                  className={`
                    min-h-[42px] p-2 border rounded-md flex flex-wrap gap-2 transition-colors
                    bg-white border-gray-200
                    ${!isEditing ? "pointer-events-none" : ""} 
                  `}
                >
                  {skills.map((s) => (
                    <Badge key={s} variant="brandBlack" className="font-medium">
                      {s}{" "}
                      {isEditing && (
                        <X
                          className="w-3 h-3 ml-1 cursor-pointer pointer-events-auto"
                          onClick={() => removeSkill(s)}
                        />
                      )}
                    </Badge>
                  ))}
                </div>

                {isEditing && (
                  <div className="flex gap-2 mt-1">
                    <Input
                      placeholder="Add skill..."
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      className="h-9 text-sm text-gray-900"
                    />
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={addSkill}
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </div>

              {user.role === "SALES" && (
                <div className="grid gap-2">
                  <Label className="text-gray-900">Assigned Leads</Label>
                  <div className="flex flex-col gap-2 p-2 border border-gray-200 rounded-md bg-white w-full overflow-y-auto max-h-[180px]">
                    {user.assignedLeads && user.assignedLeads.length > 0 ? (
                      user.assignedLeads.map((lead: any) => (
                        // MINI CARD
                        <div
                          key={lead.id}
                          className="group bg-white border border-gray-200 rounded-lg shadow-sm hover:border-gray-300 transition-all p-2.5 w-full shrink-0"
                        >
                          {/* BARIS 1: Judul Lead (Kiri) & Value (Kanan) */}
                          <div className="flex items-center justify-between gap-3 mb-1.5">
                            {/* KIRI: Judul */}
                            <div className="min-w-0 flex-1">
                              <p
                                className="text-sm font-medium text-gray-900 truncate"
                                title={lead.title}
                              >
                                {lead.title}
                              </p>
                            </div>

                            {/* KANAN: Value */}
                            <div className="shrink-0">
                              <span className="text-xs font-medium text-gray-600 whitespace-nowrap">
                                {new Intl.NumberFormat("id-ID", {
                                  style: "currency",
                                  currency: "IDR",
                                  maximumFractionDigits: 0,
                                }).format(lead.value || 0)}
                              </span>
                            </div>
                          </div>

                          {/* BARIS 2: Company (Kiri) & Status (Kanan) */}
                          <div className="flex items-center justify-between gap-3">
                            {/* KIRI: Company Name */}
                            <div className="min-w-0 flex-1">
                              <p
                                className="text-xs text-gray-500 truncate"
                                title={lead.company}
                              >
                                {lead.company || "No Company"}
                              </p>
                            </div>

                            {/* KANAN: Badge Status */}
                            <div className="shrink-0">
                              <Badge
                                variant="secondary"
                                className={`text-[10px] px-1.5 h-5 font-normal border-0 whitespace-nowrap ${
                                  lead.status === "WON"
                                    ? "bg-green-100 text-green-700"
                                    : lead.status === "LOST"
                                      ? "bg-red-100 text-red-700"
                                      : "bg-blue-50 text-blue-700"
                                }`}
                              >
                                {formatLeadStatus(lead.status)}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="flex items-center justify-center h-10">
                        <span className="text-sm text-gray-400 italic">
                          - Empty -
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {isEditing && (
          // Tombol Cancel sudah dihapus dari sini, sisa Save saja
          <div className="flex justify-end pt-6 mt-8 border-t border-gray-100">
            <Button variant="brand" type="submit" disabled={loading}>
              {loading ? (
                <Loader2 className="animate-spin w-4 h-4 mr-2" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}{" "}
              Save Changes
            </Button>
          </div>
        )}
      </form>
    </div>
  );
}
