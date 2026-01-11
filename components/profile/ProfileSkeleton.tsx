import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";

export default function ProfileSkeleton() {
  return (
    <div className="p-6 max-w-7xl mx-auto pb-20 bg-gray-50 min-h-screen">
      {/* Header Page Skeleton */}
      <div className="mb-6">
        <Skeleton className="h-8 w-48 mb-2 bg-gray-200" />
        <Skeleton className="h-4 w-64 bg-gray-200" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        {/* --- LEFT COLUMN: SIDEBAR SKELETON --- */}
        <div className="lg:col-span-4">
          <Card className="h-full border-gray-200 shadow-sm">
             <CardContent className="p-6 flex flex-col items-center">
               {/* Avatar Besar */}
               <Skeleton className="w-32 h-32 rounded-full mb-4 bg-gray-200" />
               {/* Nama & Role */}
               <Skeleton className="h-6 w-48 mb-2 bg-gray-200" />
               <Skeleton className="h-4 w-32 mb-6 bg-gray-200" />
               
               {/* Info Lines (Email, Dept, Status) */}
               <div className="w-full space-y-4 mt-2">
                 <Skeleton className="h-12 w-full rounded-md bg-gray-200" />
                 <Skeleton className="h-12 w-full rounded-md bg-gray-200" />
                 <Skeleton className="h-12 w-full rounded-md bg-gray-200" />
               </div>
             </CardContent>
          </Card>
        </div>

        {/* --- RIGHT COLUMN: TABS & FORM SKELETON --- */}
        <div className="lg:col-span-8">
           <Card className="min-h-[600px] border-gray-200 shadow-sm overflow-hidden">
              {/* Tabs Header Skeleton */}
              <div className="border-b border-gray-200 bg-white h-15 flex items-end px-4 pt-4">
                 <div className="flex gap-6 w-full pb-3 justify-between">
                    <Skeleton className="h-8 w-24 bg-gray-200" />
                    <Skeleton className="h-8 w-24 bg-gray-200" />
                    <Skeleton className="h-8 w-24 bg-gray-200" />
                 </div>
              </div>

              {/* Tab Content (Form Simulation) */}
              <div className="p-8 space-y-8">
                 {/* Row 1: 2 Inputs Sejajar */}
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                       <Skeleton className="h-4 w-20 bg-gray-200" />
                       <Skeleton className="h-10 w-full bg-gray-200" />
                    </div>
                    <div className="space-y-2">
                       <Skeleton className="h-4 w-20 bg-gray-200" />
                       <Skeleton className="h-10 w-full bg-gray-200" />
                    </div>
                 </div>

                 {/* Row 2: Input Panjang */}
                 <div className="space-y-2">
                    <Skeleton className="h-4 w-32 bg-gray-200" />
                    <Skeleton className="h-10 w-full bg-gray-200" />
                 </div>

                 {/* Row 3: Text Area */}
                 <div className="space-y-2">
                    <Skeleton className="h-4 w-24 bg-gray-200" />
                    <Skeleton className="h-32 w-full bg-gray-200" />
                 </div>

                 {/* Button */}
                 <Skeleton className="h-10 w-32 bg-gray-200" />
              </div>
           </Card>
        </div>
      </div>
    </div>
  )
}