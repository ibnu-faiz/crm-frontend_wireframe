import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

// 1. SKELETON UNTUK STATS CARD (Yang 4 kotak di atas)
export function StatsSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {[...Array(4)].map((_, i) => (
        <Card key={i} className="p-6 space-y-2">
          <Skeleton className="h-4 w-1/2" /> {/* Label */}
          <Skeleton className="h-8 w-3/4" /> {/* Angka Besar */}
          <Skeleton className="h-3 w-1/4" /> {/* Subtext/Persentase */}
        </Card>
      ))}
    </div>
  );
}

// 2. SKELETON UNTUK CHART (LeadsChart, RevenueChart, LeadSource)
export function ChartSkeleton({ className }: { className?: string }) {
  return (
    <Card className={className}>
      <CardHeader>
        <Skeleton className="h-6 w-48 mb-2" /> {/* Judul Chart */}
        <Skeleton className="h-4 w-64" /> {/* Sub-judul */}
      </CardHeader>
      <CardContent>
        {/* Kotak besar simulasi grafik */}
        <Skeleton className="h-[300px] w-full rounded-xl" />
      </CardContent>
    </Card>
  );
}

// 3. SKELETON UNTUK LIST (ActivityList, RecentDeals)
export function ListSkeleton() {
  return (
    <Card className="h-full">
      <CardHeader>
        <Skeleton className="h-6 w-32" /> {/* Judul List */}
      </CardHeader>
      <CardContent className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex items-center gap-4">
            <Skeleton className="h-10 w-10 rounded-full flex-shrink-0" /> {/* Avatar */}
            <div className="space-y-2 flex-1">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-3 w-2/3" />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}