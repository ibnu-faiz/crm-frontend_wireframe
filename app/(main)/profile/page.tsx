"use client";

import useSWR from "swr";
import {
  UserIcon,
  LockClosedIcon,
  BellIcon,
} from "@heroicons/react/24/outline";

// UI Components
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";

// Utils & Types
import { fetcher } from "@/lib/fetcher";
import { TeamMember } from "@/lib/types";

// Custom Profile Components
import ProfileSidebar from "@/components/profile/ProfileSidebar";
import ProfileTabContent from "@/components/profile/ProfileTabContent";
import AccountTabContent from "@/components/profile/AccountTabContent";
import NotificationTabContent from "@/components/profile/NotificationTabContent";
import ProfileSkeleton from "@/components/profile/ProfileSkeleton";
import { useEffect } from "react";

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

// --- 3. Main Component ---
export default function ProfilePage() {
  const { data, error, isLoading, mutate } = useSWR<{ user: TeamMember }>(
    `${API_URL}/auth/profile`,
    fetcher,
  );
  const user = data?.user;

  useEffect(() => {
        document.title = "Profile | CRM CMLABS";
      }, []);

  // Loading State
  if (isLoading) {
    return <ProfileSkeleton />;
  }

  // Error State
  if (error || !user) {
    return (
      <div className="p-6 flex flex-col items-center justify-center min-h-screen text-red-500">
        <p>Failed to load profile data.</p>
      </div>
    );
  }

  // Success State
  return (
    <div className="p-6 max-w-7xl mx-auto pb-20 min-h-screen">
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
        <p className="text-sm text-gray-500">Manage your account settings</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        {/* --- LEFT COLUMN: SIDEBAR --- */}
        <div className="lg:col-span-4">
          <ProfileSidebar user={user} mutate={mutate} />
        </div>

        {/* --- RIGHT COLUMN: TABS CONTENT --- */}
        <div className="lg:col-span-8">
          <Card className="border-gray-200 shadow-sm bg-white min-h-[600px] py-0 overflow-hidden">
            <Tabs defaultValue="profile" className="w-full">
              {/* Tabs Header Navigation */}
              <div className="w-full border-b-2 h-15 border-gray-200 bg-white">
                {/* Tambahkan items-end agar tab menempel ke bawah */}
                <TabsList className="flex w-full h-full p-0 bg-transparent justify-start items-end">
                  {/* 1. Tambahkan 'group' di sini (di dalam backtick string template) */}
                  <TabsTrigger
                    value="profile"
                    className={`${leadTabStyle} group`}
                  >
                    {/* 2. Ubah selector jadi 'group-data-...' */}
                    <UserIcon className="!w-5 !h-5 group-data-[state=active]:stroke-[2px] transition-all" />
                    Profile
                  </TabsTrigger>

                  <TabsTrigger
                    value="account"
                    className={`${leadTabStyle} group`}
                  >
                    <LockClosedIcon className="!w-5 !h-5 group-data-[state=active]:stroke-[2px] transition-all" />
                    Account
                  </TabsTrigger>

                  <TabsTrigger
                    value="notifications"
                    className={`${leadTabStyle} group`}
                  >
                    <BellIcon className="!w-5 !h-5 group-data-[state=active]:stroke-[2px] transition-all" />
                    Notifications
                  </TabsTrigger>
                </TabsList>
              </div>

              {/* --- TAB CONTENTS --- */}

              {/* 1. Profile Details Form */}
              <TabsContent
                value="profile"
                className="p-8 animate-in fade-in-50"
              >
                <ProfileTabContent user={user} mutate={mutate} />
              </TabsContent>

              {/* 2. Password & Security */}
              <TabsContent
                value="account"
                className="p-8 animate-in fade-in-50"
              >
                <AccountTabContent />
              </TabsContent>

              {/* 3. Notifications Settings */}
              <TabsContent
                value="notifications"
                className="p-8 animate-in fade-in-50"
              >
                <NotificationTabContent />
              </TabsContent>
            </Tabs>
          </Card>
        </div>
      </div>
    </div>
  );
}
