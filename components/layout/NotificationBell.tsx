"use client";

import useSWR, { mutate } from "swr";
import {
  Bell,
  Check,
  Info,
  AlertTriangle,
  XCircle,
  Loader2,
} from "lucide-react";
import { BellIcon, BellAlertIcon } from "@heroicons/react/24/solid";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { fetcher } from "@/lib/fetcher"; // Pastikan path fetcher benar
import { useRouter } from "next/navigation";
import { useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "";

export default function NotificationBell() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);

  // 1. Fetch Notifikasi (Polling setiap 15 detik)
  const { data, isLoading } = useSWR(`${API_URL}/notifications`, fetcher, {
    refreshInterval: 15000,
  });

  const notifications = data?.notifications || [];
  const unreadCount = data?.unreadCount || 0;

  // 2. Handler: Tandai sudah dibaca saat dibuka
  const handleOpenChange = async (open: boolean) => {
    setIsOpen(open);
    if (open && unreadCount > 0) {
      try {
        const token = sessionStorage.getItem("token");
        // Panggil API mark as read
        await fetch(`${API_URL}/notifications/read`, {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` },
        });

        // Update local data SWR biar badge merah hilang instan
        mutate(`${API_URL}/notifications`);
      } catch (error) {
        console.error("Failed to mark notifications as read");
      }
    }
  };

  // Helper untuk Icon berdasarkan Type
  const getIcon = (type: string) => {
    switch (type) {
      case "SUCCESS":
        return <Check className="w-4 h-4 text-green-600" />;
      case "WARNING":
        return <AlertTriangle className="w-4 h-4 text-amber-600" />;
      case "ERROR":
        return <XCircle className="w-4 h-4 text-red-600" />; // GANTI "DANGER" JADI "ERROR"
      // Tambahkan case "DANGER" juga boleh buat jaga-jaga
      case "DANGER":
        return <XCircle className="w-4 h-4 text-red-600" />;
      default:
        return <Info className="w-4 h-4 text-blue-600" />;
    }
  };

  const getBgColor = (type: string) => {
    switch (type) {
      case "SUCCESS":
        return "bg-green-50";
      case "WARNING":
        return "bg-amber-50";
      case "ERROR":
        return "bg-red-50"; // GANTI "DANGER" JADI "ERROR"
      case "DANGER":
        return "bg-red-50";
      default:
        return "bg-blue-50";
    }
  };

  return (
    <Popover open={isOpen} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button variant="brandInverse" size="icon" className="rounded-full">
          {unreadCount > 0 ? (
            <BellAlertIcon className="w-5 h-5 text-red-600 animate-pulse hover:-rotate-12" />
          ) : (
            <BellIcon className="w-5 h-5 transition-transform duration-300 hover:-rotate-12" />
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        className="w-80 p-0 shadow-lg border-gray-200"
      >
        <div className="flex items-center justify-between px-4 py-3 border-b bg-gray-50/50">
          <h4 className="font-semibold text-sm">Notifications</h4>
          {unreadCount > 0 && (
            <Badge
              variant="secondary"
              className="text-xs bg-white border-gray-200 text-gray-600"
            >
              {unreadCount} new
            </Badge>
          )}
        </div>

        <ScrollArea className="h-[300px]">
          {isLoading ? (
            <div className="flex justify-center items-center h-20">
              <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-gray-500 space-y-2">
              <Bell className="w-8 h-8 opacity-20" />
              <p className="text-xs">No notifications yet.</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {notifications.map((notif: any) => (
                <div
                  key={notif.id}
                  onClick={() => notif.link && router.push(notif.link)}
                  className={`
                    px-4 py-3 hover:bg-gray-50 transition-colors cursor-pointer flex gap-3
                    ${!notif.isRead ? "bg-blue-50/30" : ""}
                  `}
                >
                  <div
                    className={`mt-1 h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0 ${getBgColor(notif.type)}`}
                  >
                    {getIcon(notif.type)}
                  </div>
                  <div className="space-y-1">
                    <p
                      className={`text-sm ${!notif.isRead ? "font-semibold text-gray-900" : "font-medium text-gray-700"}`}
                    >
                      {notif.title}
                    </p>
                    <p className="text-xs text-gray-500 line-clamp-2">
                      {notif.message}
                    </p>
                    <p className="text-[10px] text-gray-400">
                      {new Date(notif.createdAt).toLocaleDateString("en-US", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                  {!notif.isRead && (
                    <div className="mt-2 h-2 w-2 rounded-full bg-blue-500 flex-shrink-0" />
                  )}
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
