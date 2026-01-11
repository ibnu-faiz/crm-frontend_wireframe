import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";

export default function TeamDetailSkeleton() {
  return (
    <div className="p-6">
      {/* Back Button */}
      <div className="flex items-center gap-3 mb-4">
        <Skeleton className="h-9 w-9 rounded-full" />
        <Skeleton className="h-4 w-24" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {/* KIRI: Profile Card Skeleton */}
        <Card className="py-0">
          <CardContent className="p-6 flex flex-col items-center">
             {/* Avatar Besar */}
             <Skeleton className="w-24 h-24 rounded-full mb-5 mt-5" />
             {/* Nama & Role */}
             <Skeleton className="h-7 w-40 mb-2" />
             <Skeleton className="h-4 w-24 mb-3" />
             
             {/* Badges */}
             <div className="flex gap-2 mb-6">
                <Skeleton className="h-5 w-16 rounded-md" />
                <Skeleton className="h-5 w-16 rounded-md" />
             </div>

             {/* Details (Email, Date) */}
             <div className="w-full space-y-4 mb-6">
                <div className="flex items-center gap-3">
                   <Skeleton className="h-4 w-4" />
                   <Skeleton className="h-4 w-full" />
                </div>
                <div className="flex items-center gap-3">
                   <Skeleton className="h-4 w-4" />
                   <Skeleton className="h-4 w-2/3" />
                </div>
             </div>

             {/* Buttons Action */}
             <div className="flex gap-2 w-full">
                <Skeleton className="h-9 flex-1" />
                <Skeleton className="h-9 flex-1" />
             </div>
          </CardContent>
        </Card>

        {/* KANAN: Tabs & Content Skeleton */}
        <div className="lg:col-span-2">
           <Card className="h-full overflow-hidden">
              {/* Tabs Header */}
              <div className="border-b border-gray-100 bg-white p-2">
                 <div className="flex gap-3 px-4 pt-2 justify-between">
                    <Skeleton className="h-8 w-24" />
                    <Skeleton className="h-8 w-24" />
                    <Skeleton className="h-8 w-24" />
                 </div>
              </div>
              
              {/* Content Body */}
              <div className="p-6 space-y-6">
                 {/* Title */}
                 <Skeleton className="h-6 w-32" />
                 
                 {/* Content Lines */}
                 <div className="space-y-3">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                 </div>

                 {/* Simulated List/Chart */}
                 <div className="pt-4 space-y-3">
                    <Skeleton className="h-32 w-full rounded-lg" />
                 </div>
              </div>
           </Card>
        </div>
      </div>
    </div>
  )
}