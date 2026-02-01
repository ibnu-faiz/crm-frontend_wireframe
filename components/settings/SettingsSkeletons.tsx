import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";

// --- GLASS STYLE CONSTANTS ---
const GLASS_PANEL = "bg-white/40 dark:bg-black/40 backdrop-blur-md border border-white/20 shadow-sm";
const GLASS_SKELETON = "bg-black/5 dark:bg-white/10";
const GLASS_INNER = "bg-white/20 border border-white/10";

export function SettingsSkeleton() {
  return (
    <div className="p-6 w-full mx-auto pb-20 min-h-screen">
      
      {/* 1. HEADER HALAMAN SKELETON */}
      <div className="mb-6 space-y-2">
        <Skeleton className={cn("h-8 w-40", GLASS_SKELETON)} />
        <Skeleton className={cn("h-4 w-64", GLASS_SKELETON)} />
      </div>

      <div className="w-full">
        {/* 2. MAIN CARD SKELETON */}
        <Card className={cn("border-gray-200 w-full overflow-hidden", GLASS_PANEL)}>
          
          {/* CARD HEADER SKELETON */}
          <CardHeader className="border-b border-white/10 pb-5">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-4">
                {/* Icon Box */}
                <Skeleton className={cn("w-14 h-14 rounded-xl shrink-0", GLASS_SKELETON)} />
                
                {/* Title & Desc */}
                <div className="space-y-2">
                  <Skeleton className={cn("h-6 w-48", GLASS_SKELETON)} />
                  <Skeleton className={cn("h-4 w-72", GLASS_SKELETON)} />
                </div>
              </div>

              {/* Action Button */}
              <Skeleton className={cn("h-9 w-20 rounded-md", GLASS_SKELETON)} />
            </div>
          </CardHeader>

          {/* CARD CONTENT SKELETON */}
          <CardContent className="p-0">
            <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-white/10">
              
              {/* KOLOM KIRI: COMPANY IDENTITY */}
              <div className="p-6 lg:p-8 space-y-6">
                {/* Section Sub-header */}
                <div className="flex items-center gap-2 mb-3">
                  <Skeleton className={cn("h-9 w-9 rounded-md", GLASS_SKELETON)} />
                  <Skeleton className={cn("h-5 w-36", GLASS_SKELETON)} />
                </div>

                {/* Form Fields */}
                <div className="grid gap-6">
                  {/* Field 1 */}
                  <div className="grid gap-2">
                    <Skeleton className={cn("h-4 w-32", GLASS_SKELETON)} />
                    <Skeleton className={cn("h-10 w-full max-w-md rounded-md", GLASS_INNER)} />
                  </div>
                  {/* Field 2 (Textarea) */}
                  <div className="grid gap-2">
                    <Skeleton className={cn("h-4 w-36", GLASS_SKELETON)} />
                    <Skeleton className={cn("h-28 w-full max-w-md rounded-md", GLASS_INNER)} />
                  </div>
                  {/* Field 3 */}
                  <div className="grid gap-2">
                    <Skeleton className={cn("h-4 w-28", GLASS_SKELETON)} />
                    <Skeleton className={cn("h-10 w-full max-w-md rounded-md", GLASS_INNER)} />
                  </div>
                </div>
              </div>

              {/* KOLOM KANAN: FINANCIAL CONFIG */}
              <div className="p-6 lg:p-8 space-y-6">
                {/* Section Sub-header */}
                <div className="flex items-center gap-2 mb-3">
                  <Skeleton className={cn("h-9 w-9 rounded-md", GLASS_SKELETON)} />
                  <Skeleton className={cn("h-5 w-44", GLASS_SKELETON)} />
                </div>

                <div className="space-y-6">
                  {/* Tax Rate Field */}
                  <div className="grid gap-2">
                    <Skeleton className={cn("h-4 w-40", GLASS_SKELETON)} />
                    <Skeleton className={cn("h-10 w-32 rounded-md", GLASS_INNER)} />
                    
                    {/* Helper Text */}
                    <div className="space-y-2 mt-1">
                      <Skeleton className={cn("h-3 w-full max-w-xs", GLASS_SKELETON)} />
                      <Skeleton className={cn("h-3 w-2/3 max-w-xs", GLASS_SKELETON)} />
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}