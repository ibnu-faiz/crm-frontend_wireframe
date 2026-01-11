import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";

// 1. SKELETON UNTUK SATU KARTU (Satuan)
export function TeamCardSkeleton() {
  return (
    <Card className="hover:shadow-md transition-shadow w-full max-w-[350px] mx-auto py-2">
      <CardContent className="p-3">
        {/* Header: Badge & Menu */}
        <div className="flex items-start justify-between mb-3">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-4 w-4 rounded-full" />
        </div>

        {/* Avatar & Nama */}
        <div className="flex flex-col items-center mb-3">
          <div className="relative">
            <Skeleton className="w-24 h-24 rounded-full border-4 border-white shadow-sm" />
          </div>
          <Skeleton className="h-6 w-3/4 mt-3 mb-1" />
          <Skeleton className="h-4 w-1/2" />
        </div>

        {/* Info Block */}
        <div className="space-y-2 p-3 bg-gray-50 rounded-md border border-gray-100 mb-2">
          <div className="flex items-center gap-2">
             <Skeleton className="h-4 w-4 rounded-full" />
             <Skeleton className="h-3 w-full" />
          </div>
          <div className="flex items-center gap-2">
             <Skeleton className="h-4 w-4 rounded-full" />
             <Skeleton className="h-3 w-2/3" />
          </div>
        </div>

        {/* Footer */}
        <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-3 w-20" />
        </div>
      </CardContent>
    </Card>
  );
}

// 2. SKELETON UNTUK HALAMAN TEAM (Header + Grid Loop)
export function TeamPageSkeleton() {
  return (
    <div className="p-6">
      {/* HEADER SKELETON */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
        <div>
           {/* Title */}
           <Skeleton className="h-8 w-48 bg-gray-200 mb-2" />
           {/* Filters */}
           <div className="flex gap-4 mt-2">
              <Skeleton className="h-4 w-16 bg-gray-200" />
              <Skeleton className="h-4 w-16 bg-gray-200" />
              <Skeleton className="h-4 w-16 bg-gray-200" />
              <Skeleton className="h-4 w-16 bg-gray-200" />
           </div>
        </div>
        {/* Search & Add Button */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
           <Skeleton className="h-9 w-full sm:w-64 rounded-full bg-gray-200" />
           <Skeleton className="h-9 w-28 rounded-md bg-gray-200" />
        </div>
      </div>

      {/* GRID SKELETON (Memanggil TeamCardSkeleton di atas) */}
      <div className="grid grid-cols-1 sm:grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-3">
         {Array.from({ length: 8 }).map((_, index) => (
             <TeamCardSkeleton key={index} />
         ))}
      </div>
    </div>
  );
}