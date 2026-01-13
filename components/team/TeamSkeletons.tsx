import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

// --- GLASS STYLE CONSTANTS ---
const GLASS_PANEL = "bg-white/40 dark:bg-black/40 backdrop-blur-md border border-white/20 shadow-sm";
const GLASS_SKELETON = "bg-black/5 dark:bg-white/10";
const GLASS_ITEM = "bg-white/20 border border-white/20";

// 1. SKELETON UNTUK SATU KARTU (Satuan - Grid Item)
export function TeamCardSkeleton() {
  return (
    <Card className={cn("hover:shadow-md transition-shadow w-full max-w-[350px] mx-auto py-2", GLASS_PANEL)}>
      <CardContent className="p-3">
        {/* Header: Badge & Menu */}
        <div className="flex items-start justify-between mb-3">
          <Skeleton className={cn("h-5 w-16 rounded-full", GLASS_SKELETON)} />
          <Skeleton className={cn("h-4 w-4 rounded-full", GLASS_SKELETON)} />
        </div>

        {/* Avatar & Nama */}
        <div className="flex flex-col items-center mb-3">
          <div className="relative">
            <Skeleton className={cn("w-24 h-24 rounded-full border-4 border-white/10 shadow-sm", GLASS_SKELETON)} />
          </div>
          <Skeleton className={cn("h-6 w-3/4 mt-3 mb-1", GLASS_SKELETON)} />
          <Skeleton className={cn("h-4 w-1/2", GLASS_SKELETON)} />
        </div>

        {/* Info Block (Glass Inner Box) */}
        <div className={cn("space-y-2 p-3 rounded-md mb-2", GLASS_ITEM)}>
          <div className="flex items-center gap-2">
             <Skeleton className={cn("h-4 w-4 rounded-full", GLASS_SKELETON)} />
             <Skeleton className={cn("h-3 w-full", GLASS_SKELETON)} />
          </div>
          <div className="flex items-center gap-2">
             <Skeleton className={cn("h-4 w-4 rounded-full", GLASS_SKELETON)} />
             <Skeleton className={cn("h-3 w-2/3", GLASS_SKELETON)} />
          </div>
        </div>

        {/* Footer */}
        <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between">
          <Skeleton className={cn("h-3 w-24", GLASS_SKELETON)} />
          <Skeleton className={cn("h-3 w-20", GLASS_SKELETON)} />
        </div>
      </CardContent>
    </Card>
  );
}

// 2. SKELETON UNTUK HALAMAN TEAM (List/Grid Page)
export function TeamPageSkeleton() {
  return (
    <div className="p-6">
      {/* HEADER SKELETON */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
        <div>
           {/* Title */}
           <Skeleton className={cn("h-8 w-48 mb-2", GLASS_SKELETON)} />
           {/* Filters */}
           <div className="flex gap-4 mt-2">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className={cn("h-4 w-16", GLASS_SKELETON)} />
              ))}
           </div>
        </div>
        {/* Search & Add Button */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
           <Skeleton className={cn("h-10 w-full sm:w-64 rounded-full", GLASS_SKELETON)} />
           <Skeleton className={cn("h-10 w-28 rounded-md", GLASS_SKELETON)} />
        </div>
      </div>

      {/* GRID SKELETON */}
      <div className="grid grid-cols-1 sm:grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-3">
         {Array.from({ length: 8 }).map((_, index) => (
             <TeamCardSkeleton key={index} />
         ))}
      </div>
    </div>
  );
}

// 3. SKELETON UNTUK HALAMAN DETAIL (Main Request)
export default function TeamDetailSkeleton() {
  return (
    <div className="p-6">
      {/* Back Button */}
      <div className="flex items-center gap-3 mb-4">
        <Skeleton className={cn("h-9 w-9 rounded-full", GLASS_SKELETON)} />
        <Skeleton className={cn("h-4 w-24", GLASS_SKELETON)} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        
        {/* --- KIRI: PROFILE CARD --- */}
        <Card className={cn("py-0", GLASS_PANEL)}>
          <CardContent className="p-6 flex flex-col items-center text-center">
             {/* Avatar Besar */}
             <Skeleton className={cn("w-24 h-24 rounded-full border-4 border-white/10 shadow-xl mb-5 mt-5", GLASS_SKELETON)} />
             
             {/* Nama & Role */}
             <Skeleton className={cn("h-7 w-40 mb-2", GLASS_SKELETON)} />
             <Skeleton className={cn("h-4 w-24 mb-3", GLASS_SKELETON)} />
             
             {/* Badges (Department & Status) */}
             <div className="flex gap-2 mb-6 justify-center">
                <Skeleton className={cn("h-6 w-20 rounded-md", GLASS_SKELETON)} />
                <Skeleton className={cn("h-6 w-20 rounded-md", GLASS_SKELETON)} />
             </div>

             {/* Details (Email, Joined Date) */}
             <div className="w-full space-y-4 mb-6 text-left">
                <div className="flex items-center gap-3">
                   <Skeleton className={cn("h-4 w-4 rounded-full", GLASS_SKELETON)} />
                   <Skeleton className={cn("h-4 w-48", GLASS_SKELETON)} />
                </div>
                <div className="flex items-center gap-3">
                   <Skeleton className={cn("h-4 w-4 rounded-full", GLASS_SKELETON)} />
                   <Skeleton className={cn("h-4 w-32", GLASS_SKELETON)} />
                </div>
             </div>

             {/* Buttons Action (Edit & Delete) */}
             <div className="flex gap-2 w-full">
                <Skeleton className={cn("h-9 flex-1 rounded-md", GLASS_SKELETON)} />
                <Skeleton className={cn("h-9 flex-1 rounded-md", GLASS_SKELETON)} />
             </div>
          </CardContent>
        </Card>

        {/* --- KANAN: TABS & CONTENT --- */}
        <div className="lg:col-span-2">
           <Card className={cn("h-full overflow-hidden py-0", GLASS_PANEL)}>
              
              {/* Tabs Header */}
              {/* Menggunakan border-white/10 untuk garis pemisah glass */}
              <div className="border-b border-white/10 p-0 bg-white/5">
                 <div className="flex px-6 items-end h-14 gap-6 justify-between">
                    {/* Tab 1 (Overview) - Active simulation */}
                    <div className="pb-3 border-b-2 border-white/20">
                        <Skeleton className={cn("h-5 w-20", GLASS_SKELETON)} />
                    </div>
                    {/* Tab 2 (Deals) */}
                    <div className="pb-3">
                        <Skeleton className={cn("h-5 w-20", GLASS_SKELETON)} />
                    </div>
                    {/* Tab 3 (Performance) */}
                    <div className="pb-3">
                        <Skeleton className={cn("h-5 w-24", GLASS_SKELETON)} />
                    </div>
                 </div>
              </div>
              
              {/* Content Body */}
              <div className="p-6 space-y-8">
                 
                 {/* Section 1: About/Bio */}
                 <div className="space-y-4">
                    <Skeleton className={cn("h-5 w-16 mb-2", GLASS_SKELETON)} /> {/* Heading "Bio" */}
                    <div className="space-y-2">
                        <Skeleton className={cn("h-4 w-full", GLASS_SKELETON)} />
                        <Skeleton className={cn("h-4 w-full", GLASS_SKELETON)} />
                        <Skeleton className={cn("h-4 w-3/4", GLASS_SKELETON)} />
                    </div>
                 </div>

                 {/* Section 2: Skills */}
                 <div className="space-y-4">
                    <Skeleton className={cn("h-5 w-16 mb-2", GLASS_SKELETON)} /> {/* Heading "Skills" */}
                    <div className="flex flex-wrap gap-2">
                        <Skeleton className={cn("h-6 w-20 rounded-full", GLASS_SKELETON)} />
                        <Skeleton className={cn("h-6 w-24 rounded-full", GLASS_SKELETON)} />
                        <Skeleton className={cn("h-6 w-16 rounded-full", GLASS_SKELETON)} />
                        <Skeleton className={cn("h-6 w-20 rounded-full", GLASS_SKELETON)} />
                    </div>
                 </div>

                 {/* Section 3: Reports To */}
                 <div className="space-y-4">
                    <Skeleton className={cn("h-5 w-24 mb-2", GLASS_SKELETON)} /> {/* Heading "Reports To" */}
                    <Skeleton className={cn("h-5 w-40", GLASS_SKELETON)} />
                 </div>

              </div>
           </Card>
        </div>
      </div>
    </div>
  );
}