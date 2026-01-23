import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const GLASS_CARD = "bg-white/40 dark:bg-black/40 backdrop-blur-md border-white/20 shadow-xl ring-1 ring-black/5";

const GLASS_SKELETON = "bg-black/5 dark:bg-white/10";

// 1. SKELETON UNTUK STATS CARD
export function DashboardStatsSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
      {[1, 2, 3].map((i) => (
        <Card key={i} className={cn("border-none", GLASS_CARD)}>
          <CardContent className="flex flex-col items-center justify-center py-6">
            {/* 1. HEADER SKELETON (Icon & Title) */}
            {/* Rata tengah, ukuran kecil meniru text-sm */}
            <div className="mb-3 flex items-center justify-center w-full">
              <Skeleton
                className={cn("h-4 w-28 rounded-full", GLASS_SKELETON)}
              />
            </div>

            {/* 2. VALUE SKELETON (Angka Besar) */}
            {/* Rata tengah, ukuran besar meniru text-3xl */}
            <div className="mb-3 flex items-center justify-center w-full">
              <Skeleton
                className={cn("h-10 w-40 rounded-lg", GLASS_SKELETON)}
              />
            </div>

            {/* 3. FOOTER SKELETON (Percentage Badge) */}
            {/* Rata tengah, ukuran kecil meniru badge persen */}
            <div className="flex items-center justify-center w-full">
              <Skeleton
                className={cn("h-5 w-16 rounded-full", GLASS_SKELETON)}
              />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function StatsSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {[...Array(4)].map((_, i) => (
        <Card key={i} className={cn("p-6 space-y-3", GLASS_CARD)}>
          <Skeleton className={cn("h-4 w-1/2", GLASS_SKELETON)} />
          <Skeleton className={cn("h-8 w-3/4", GLASS_SKELETON)} />
          <Skeleton className={cn("h-3 w-1/4", GLASS_SKELETON)} />
        </Card>
      ))}
    </div>
  );
}

// 2. SKELETON UNTUK CHART
export function ChartSkeleton({ className }: { className?: string }) {
  return (
    <Card className={cn(className, GLASS_CARD)}>
      <CardHeader>
        <Skeleton className={cn("h-6 w-48 mb-2", GLASS_SKELETON)} />
        <Skeleton className={cn("h-4 w-64", GLASS_SKELETON)} />
      </CardHeader>
      <CardContent>
        {/* Grafik besar */}
        <Skeleton
          className={cn("h-[350px] w-full rounded-xl", GLASS_SKELETON)}
        />
      </CardContent>
    </Card>
  );
}

// 3. SKELETON UNTUK LIST
export function ListSkeleton() {
  return (
    <Card className={GLASS_CARD}>
      <CardHeader>
        <Skeleton className={cn("h-6 w-32", GLASS_SKELETON)} />
      </CardHeader>
      <CardContent className="space-y-6">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex items-center gap-4">
            <Skeleton
              className={cn(
                "h-10 w-10 rounded-full flex-shrink-0",
                GLASS_SKELETON,
              )}
            />
            <div className="space-y-2 flex-1">
              <Skeleton className={cn("h-4 w-full", GLASS_SKELETON)} />
              <Skeleton className={cn("h-3 w-2/3", GLASS_SKELETON)} />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export function SourceChartSkeleton() {
  return (
    <Card className={cn("flex flex-col h-[300px]", GLASS_CARD)}>
      <CardHeader className="justify-center items-center pb-2">
        <Skeleton className={cn("h-7 w-48", GLASS_SKELETON)} />
      </CardHeader>

      <CardContent className="flex flex-col items-center justify-center">
        {/* Area Chart Donut */}
        <div className="relative h-[200px] w-[200px] flex items-center justify-center mb-4">
          {/* Lingkaran Luar */}
          <Skeleton
            className={cn("h-full w-full rounded-full", GLASS_SKELETON)}
          />

          {/* Lingkaran Dalam (Masking agar terlihat bolong) */}
          {/* Trik: Gunakan bg-white/20 agar terlihat seperti lapisan kaca di atasnya */}
          <div className="absolute h-[60%] w-[60%] bg-white/10 backdrop-blur-sm rounded-full border border-white/10" />
        </div>

        {/* Legend */}
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 w-full">
          {[1, 2, 3].map((item) => (
            <div key={item} className="flex items-center gap-2">
              <Skeleton
                className={cn("h-3 w-3 rounded-full", GLASS_SKELETON)}
              />
              <Skeleton className={cn("h-3 w-16", GLASS_SKELETON)} />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function QuarterSummaryCardSkeleton() {
  return (
    <Card className={cn("flex flex-col h-300px", GLASS_CARD)}>
      <CardHeader className="justify-center items-center pb-6">
        <Skeleton className={cn("h-7 w-56", GLASS_SKELETON)} />
      </CardHeader>

      <CardContent className="space-y-4 justify-center">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            // Border diperhalus agar sesuai tema glass
            className="flex items-center justify-between p-3 border border-white/20 rounded-lg bg-white/5"
          >
            <div className="flex items-center gap-4 w-full">
              <Skeleton
                className={cn(
                  "w-12 h-12 rounded-lg flex-shrink-0",
                  GLASS_SKELETON,
                )}
              />
              <div className="space-y-2 w-full">
                <Skeleton className={cn("h-3 w-24", GLASS_SKELETON)} />
                <Skeleton className={cn("h-6 w-32", GLASS_SKELETON)} />
              </div>
            </div>
            <Skeleton
              className={cn(
                "w-8 h-8 rounded-md flex-shrink-0 ml-2",
                GLASS_SKELETON,
              )}
            />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export function PipelineOverviewSkeleton() {
  return (
    <Card className={cn("h-full flex flex-col", GLASS_CARD)}>
      <CardHeader className="pb-6 items-center space-y-2">
        <Skeleton className={cn("h-6 w-40", GLASS_SKELETON)} />
        <Skeleton className={cn("h-4 w-32", GLASS_SKELETON)} />
      </CardHeader>

      <CardContent className="px-4 pb-4 pt-0 flex-1 flex flex-col space-y-4">
        <div className="space-y-4 flex-1">
          {[1, 2, 3, 4, 5].map((index) => (
            // Background item juga dibuat semi transparan
            <div
              key={index}
              className="p-4 border border-white/20 rounded-xl bg-white/5"
            >
              <div className="flex items-center justify-between mb-3">
                <Skeleton className={cn("h-4 w-24", GLASS_SKELETON)} />
                <Skeleton
                  className={cn("h-5 w-16 rounded-md", GLASS_SKELETON)}
                />
              </div>
              <Skeleton
                className={cn("h-3 w-full rounded-full", GLASS_SKELETON)}
              />
            </div>
          ))}
        </div>
        <Skeleton
          className={cn(
            "h-10 w-full mt-auto rounded-md opacity-50",
            GLASS_SKELETON,
          )}
        />
      </CardContent>
    </Card>
  );
}

export function RecentDealsSkeleton() {
  return (
    <Card className={cn("h-full flex flex-col", GLASS_CARD)}>
      <CardHeader className="pb-6 items-center space-y-2">
        <Skeleton className={cn("h-6 w-32", GLASS_SKELETON)} />
        <Skeleton className={cn("h-4 w-40", GLASS_SKELETON)} />
      </CardHeader>

      <CardContent className="px-4 pb-4 pt-0 flex-1 flex flex-col space-y-4">
        <div className="space-y-4 flex-1">
          {[1, 2, 3, 4, 5].map((index) => (
            <div
              key={index}
              className="p-4 border border-white/20 rounded-xl flex items-center justify-between bg-white/5"
            >
              <div className="space-y-2 w-full max-w-[60%]">
                <Skeleton className={cn("h-4 w-3/4", GLASS_SKELETON)} />
                <Skeleton className={cn("h-4 w-1/2", GLASS_SKELETON)} />
              </div>
              <div className="flex flex-col items-end gap-3 shrink-0">
                <Skeleton className={cn("h-6 w-20 rounded", GLASS_SKELETON)} />
                <Skeleton className={cn("h-3 w-12", GLASS_SKELETON)} />
              </div>
            </div>
          ))}
        </div>
        <Skeleton
          className={cn(
            "h-10 w-full mt-auto rounded-md opacity-50",
            GLASS_SKELETON,
          )}
        />
      </CardContent>
    </Card>
  );
}
