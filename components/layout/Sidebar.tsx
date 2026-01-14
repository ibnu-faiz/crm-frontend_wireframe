"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Users, Globe, User, HelpCircle, Settings } from "lucide-react";
import { HomeIcon, GlobeAltIcon, UsersIcon, UserIcon, InformationCircleIcon, Cog6ToothIcon } from "@heroicons/react/24/outline";
import { cn } from "@/lib/utils";
import Image from "next/image";

const menuItems = [
  { icon: HomeIcon, label: "Dashboard", href: "/dashboard" },
  { icon: GlobeAltIcon, label: "Leads", href: "/leads" },
  { icon: UsersIcon, label: "Team", href: "/team" },
  { icon: UserIcon, label: "Profile", href: "/profile" },
];

const bottomItems = [
  { icon: InformationCircleIcon, label: "Get Help", href: "/help" },
  { icon: Cog6ToothIcon, label: "Settings", href: "/settings" },
];

interface SidebarProps {
  isOpen: boolean;
}

export default function Sidebar({ isOpen }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        // BASE STYLE: Tetap Glassmorphism (Transparan + Blur)
        "hidden lg:flex flex-col h-screen sticky top-0 transition-all duration-300 ease-in-out overflow-hidden whitespace-nowrap z-40 bg-white/60 backdrop-blur-md shadow-xl",
        isOpen ? "w-64 border-r border-white/40" : "w-0 border-none opacity-0"
      )}
    >
      {/* Logo Section */}
      <div className="p-6 border-b border-white/40">
        <div className="flex items-center gap-3">
          <div className="relative w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-[0_8px_20px_rgba(0,0,0,0.15)] overflow-hidden flex-shrink-0">
            <Image
              src="/crm.png"
              alt="Logo Perusahaan"
              width={50}
              height={50}
              className="object-contain p-2"
              priority
            />
          </div>
          <div className="min-w-0">
            <h1 className="font-bold text-gray-900 truncate">Team #21</h1>
            <p className="text-xs text-gray-600 truncate">Tag From Company</p>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group",
                isActive
                  // ACTIVE STATE:
                  // - Background: Putih agak tebal (biar jelas terpilih)
                  // - Teks: Hitam (gray-900) sesuai request
                  ? "bg-white/80 text-black font-medium shadow-sm"
                  // INACTIVE STATE:
                  // - Teks: Abu-abu (gray-600)
                  // - Hover: Background putih tipis + Teks jadi hitam
                  : "text-gray-600 hover:bg-white/40 hover:text-gray-700 hover:font-medium"
              )}
            >
              <Icon 
                className={cn(
                  "w-6 h-6 flex-shrink-0 transition-colors",
                  // ICON COLOR:
                  // - Active: Hitam
                  // - Inactive: Abu-abu (hover jadi hitam)
                  isActive ? "text-black" : "text-gray-500 group-hover:text-gray-700"
                )} 
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom Navigation */}
      <div className="p-4 space-y-1 border-t border-white/40">
        {bottomItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group",
                isActive
                  ? "bg-white/80 text-black font-medium shadow-sm"
                  : "text-gray-600 hover:bg-white/40 hover:text-gray-700 hover:font-medium"
              )}
            >
              <Icon 
                 className={cn(
                  "w-6 h-6 flex-shrink-0 transition-colors",
                  isActive ? "text-black" : "text-gray-500 group-hover:text-gray-700"
                )} 
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </aside>
  );
}