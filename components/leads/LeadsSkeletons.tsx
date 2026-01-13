import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

// --- STYLE CONFIG ---
// Style utama untuk Panel/Card Kaca
const GLASS_PANEL =
  "bg-white/40 dark:bg-black/40 backdrop-blur-md border border-white/20 shadow-sm";
// Style untuk item di dalam kaca (seperti kartu kanban individual) agar terlihat 'floating'
const GLASS_ITEM =
  "bg-white/20 hover:bg-white/30 border border-white/20 shadow-sm";
// Warna skeleton bar yang lebih halus
const GLASS_SKELETON = "bg-black/5 dark:bg-white/10";

// 1. SKELETON FOR KANBAN COLUMN (GRID VIEW)
export function KanbanColumnSkeleton() {
  return (
    <div className="flex-shrink-0 w-80 flex flex-col gap-4">
      {/* 1. HEADER SKELETON */}
      {/* Header dibuat Glass Panel */}
      <div
        className={cn(
          "p-4 rounded-xl flex items-center justify-between",
          GLASS_PANEL
        )}
      >
        <div className="flex flex-col gap-2">
          <Skeleton className={cn("h-5 w-24", GLASS_SKELETON)} /> {/* Title */}
          <Skeleton className={cn("h-3 w-32", GLASS_SKELETON)} />{" "}
          {/* Subtitle */}
        </div>
        <Skeleton className={cn("h-8 w-8 rounded-full", GLASS_SKELETON)} />
      </div>

      {/* 2. CARDS CONTAINER */}
      <div className="flex-1 flex flex-col space-y-3">
        {[1, 2, 3].map((i) => (
          // Card Individual menggunakan GLASS_ITEM (lebih transparan dari panel utama)
          <div key={i} className={cn("rounded-lg p-4 space-y-3", GLASS_PANEL)}>
            {/* Header Card: Title & Company */}
            <div className="space-y-1.5">
              <Skeleton
                className={cn("h-5 w-3/4 rounded-md", GLASS_SKELETON)}
              />
              <Skeleton className={cn("h-3 w-1/2", GLASS_SKELETON)} />
            </div>

            {/* Value */}
            <Skeleton className={cn("h-6 w-28 rounded-md", GLASS_SKELETON)} />

            {/* Tags */}
            <div className="flex items-center gap-2">
              <Skeleton
                className={cn("h-5 w-20 rounded-full", GLASS_SKELETON)}
              />
              <Skeleton
                className={cn("h-5 w-16 rounded-full", GLASS_SKELETON)}
              />
            </div>

            {/* Footer: Date & Avatar */}
            <div className="pt-3 border-t border-white/10 flex items-center justify-between mt-auto">
              <div className="flex items-center gap-2">
                <Skeleton
                  className={cn("h-3 w-3 rounded-full", GLASS_SKELETON)}
                />
                <Skeleton className={cn("h-3 w-16", GLASS_SKELETON)} />
              </div>

              <div className="flex -space-x-2">
                <Skeleton
                  className={cn(
                    "h-6 w-6 rounded-full border-2 border-transparent",
                    GLASS_SKELETON
                  )}
                />
                <Skeleton
                  className={cn(
                    "h-6 w-6 rounded-full border-2 border-transparent",
                    GLASS_SKELETON
                  )}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// 2. SKELETON FOR LIST VIEW (TABLE ROWS)
export function LeadsListSkeleton() {
  return (
    <div className="space-y-4 pb-20">
      {[...Array(3)].map((_, stageIndex) => (
        <div
          key={stageIndex}
          className={cn("rounded-xl overflow-hidden", GLASS_PANEL)}
        >
          {/* A. STAGE HEADER */}
          <div className="px-6 py-4 border-b border-white/20 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Skeleton
                className={cn("w-1.5 h-10 rounded-full", GLASS_SKELETON)}
              />
              <div className="flex flex-col gap-2">
                <Skeleton className={cn("h-5 w-32", GLASS_SKELETON)} />
                <Skeleton className={cn("h-3 w-40", GLASS_SKELETON)} />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Skeleton
                className={cn("h-5 w-20 rounded-full", GLASS_SKELETON)}
              />
              <Skeleton
                className={cn("h-8 w-8 rounded-full", GLASS_SKELETON)}
              />
            </div>
          </div>

          {/* B. TABLE HEADER STRIP */}
          {/* Gunakan bg-white/5 untuk membedakan header tabel dengan body */}
          <div className="bg-white/5 px-6 py-2 border-b border-white/20">
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-4">
                <Skeleton className={cn("h-3 w-20", GLASS_SKELETON)} />
              </div>
              <div className="col-span-3">
                <Skeleton className={cn("h-3 w-16", GLASS_SKELETON)} />
              </div>
              <div className="col-span-2">
                <Skeleton className={cn("h-3 w-20", GLASS_SKELETON)} />
              </div>
              <div className="col-span-2">
                <Skeleton className={cn("h-3 w-24", GLASS_SKELETON)} />
              </div>
              <div className="col-span-1">
                <Skeleton className={cn("h-3 w-10 ml-auto", GLASS_SKELETON)} />
              </div>
            </div>
          </div>

          {/* C. ROW ITEMS */}
          <div className="divide-y divide-white/10">
            {[...Array(2)].map((_, rowIndex) => (
              <div
                key={rowIndex}
                className="grid grid-cols-12 gap-3 px-6 py-4 items-center hover:bg-white/5 transition-colors"
              >
                {/* 1. Lead Details */}
                <div className="col-span-4 flex flex-col gap-2">
                  <Skeleton
                    className={cn("h-5 w-3/4 rounded-md", GLASS_SKELETON)}
                  />
                  <Skeleton className={cn("h-3 w-1/2", GLASS_SKELETON)} />
                </div>

                {/* 2. Value */}
                <div className="col-span-3">
                  <Skeleton
                    className={cn("h-5 w-24 rounded-md", GLASS_SKELETON)}
                  />
                </div>

                {/* 3. Priority & Label */}
                <div className="col-span-2 flex flex-col gap-2 items-start">
                  <Skeleton
                    className={cn("h-5 w-20 rounded-full", GLASS_SKELETON)}
                  />
                  <Skeleton
                    className={cn("h-5 w-16 rounded-full", GLASS_SKELETON)}
                  />
                </div>

                {/* 4. Dates & Team */}
                <div className="col-span-2 flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <Skeleton
                      className={cn("h-3 w-3 rounded-full", GLASS_SKELETON)}
                    />
                    <Skeleton className={cn("h-3 w-20", GLASS_SKELETON)} />
                  </div>
                  <div className="flex -space-x-2">
                    <Skeleton
                      className={cn(
                        "h-6 w-6 rounded-full border-2 border-transparent",
                        GLASS_SKELETON
                      )}
                    />
                    <Skeleton
                      className={cn(
                        "h-6 w-6 rounded-full border-2 border-transparent",
                        GLASS_SKELETON
                      )}
                    />
                  </div>
                </div>

                {/* 5. Action */}
                <div className="col-span-1 flex justify-end">
                  <Skeleton
                    className={cn("h-8 w-8 rounded-full", GLASS_SKELETON)}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// 3. WRAPPER FOR LOADING STATE
export function LeadsLoadingState({ viewMode }: { viewMode: "grid" | "list" }) {
  if (viewMode === "list") {
    return <LeadsListSkeleton />;
  }

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {[...Array(4)].map((_, i) => (
        <KanbanColumnSkeleton key={i} />
      ))}
    </div>
  );
}

// 4. DETAIL PAGE SKELETON
export function LeadDetailSkeleton() {
  return (
    <div className="p-6">
      {/* 1. Back Button */}
      <div className="flex items-center gap-3 mb-4">
        <Skeleton className={cn("w-9 h-9 rounded-full", GLASS_SKELETON)} />
        <Skeleton className={cn("h-4 w-24", GLASS_SKELETON)} />
      </div>

      {/* 2. Header Card */}
      <Card className={cn("mb-3 p-6", GLASS_PANEL)}>
        {/* Top Row: Title & Actions */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <Skeleton
              className={cn("w-10 h-10 rounded-full", GLASS_SKELETON)}
            />
            <div className="space-y-2">
              <Skeleton className={cn("h-8 w-64", GLASS_SKELETON)} />
              <Skeleton className={cn("h-4 w-32", GLASS_SKELETON)} />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Skeleton className={cn("h-9 w-32", GLASS_SKELETON)} />
            <Skeleton className={cn("h-9 w-20", GLASS_SKELETON)} />
            <Skeleton className={cn("h-9 w-9 rounded-md", GLASS_SKELETON)} />
          </div>
        </div>

        {/* Bottom Row: Team Info */}
        <div className="flex gap-8 mt-6">
          <div className="flex gap-2 items-center">
            <Skeleton className={cn("w-4 h-4 rounded-full", GLASS_SKELETON)} />
            <div className="space-y-1">
              <Skeleton className={cn("h-3 w-16", GLASS_SKELETON)} />
              <Skeleton className={cn("h-4 w-24", GLASS_SKELETON)} />
            </div>
          </div>
          <div className="flex gap-2 items-center">
            <Skeleton className={cn("w-4 h-4 rounded-full", GLASS_SKELETON)} />
            <div className="space-y-1">
              <Skeleton className={cn("h-3 w-16", GLASS_SKELETON)} />
              <Skeleton className={cn("h-4 w-32", GLASS_SKELETON)} />
            </div>
          </div>
        </div>
      </Card>

      {/* 3. Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {/* --- LEFT SIDEBAR SKELETON (Vertical Stack) --- */}
        <div className="lg:col-span-1 space-y-4">
          {/* 1. INFO CARD (Bagian Atas: Amount, Company, Priority) */}
          <Card className={cn("p-6 space-y-5", GLASS_PANEL)}>
            {/* Amount (IDR...) */}
            <div className="space-y-1">
              <Skeleton className={cn("h-3 w-20", GLASS_SKELETON)} />{" "}
              {/* Label kecil */}
              <Skeleton className={cn("h-6 w-40", GLASS_SKELETON)} />{" "}
              {/* Value besar */}
            </div>

            {/* Company Info */}
            <div className="space-y-2">
              <Skeleton className={cn("h-4 w-24", GLASS_SKELETON)} />{" "}
              {/* Label 'Company' */}
              <Skeleton className={cn("h-5 w-32", GLASS_SKELETON)} />{" "}
              {/* Nama PT */}
            </div>

            {/* Contact Person */}
            <div className="space-y-2">
              <Skeleton className={cn("h-4 w-28", GLASS_SKELETON)} />{" "}
              {/* Label 'Contact Person' */}
              <Skeleton className={cn("h-5 w-24", GLASS_SKELETON)} />{" "}
              {/* Nama Orang */}
            </div>

            {/* Tags/Badges (Medium Priority, New Client) */}
            <div className="flex flex-wrap gap-2 pt-1">
              <Skeleton
                className={cn("h-7 w-28 rounded-full", GLASS_SKELETON)}
              />
              <Skeleton
                className={cn("h-7 w-24 rounded-full", GLASS_SKELETON)}
              />
            </div>

            {/* Dates (Icon + Text) */}
            <div className="space-y-3 pt-2 border-t border-white/10">
              <div className="flex items-center gap-3">
                <Skeleton
                  className={cn("h-4 w-4 rounded-sm", GLASS_SKELETON)}
                />{" "}
                {/* Icon Calendar */}
                <Skeleton className={cn("h-4 w-32", GLASS_SKELETON)} />
              </div>
              <div className="flex items-center gap-3">
                <Skeleton
                  className={cn("h-4 w-4 rounded-sm", GLASS_SKELETON)}
                />{" "}
                {/* Icon Calendar */}
                <Skeleton className={cn("h-4 w-32", GLASS_SKELETON)} />
              </div>
            </div>
          </Card>

          {/* 2. DETAIL CARD (Collapsible Style) */}
          <Card
            className={cn("p-6 flex items-center justify-between", GLASS_PANEL)}
          >
            <Skeleton className={cn("h-5 w-16", GLASS_SKELETON)} />{" "}
            {/* Title 'Detail' */}
            <Skeleton
              className={cn("h-5 w-5 rounded-full", GLASS_SKELETON)}
            />{" "}
            {/* Icon Chevron */}
          </Card>

          {/* 3. SOURCE CARD (Sesuai Request: Ada Badge Beta & List Kiri-Kanan) */}
          <Card className={cn("p-6", GLASS_PANEL)}>
            {/* Header: Title 'Source' + Badge 'Beta' + Chevron */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Skeleton className={cn("h-5 w-16", GLASS_SKELETON)} />{" "}
                {/* Title */}
                <Skeleton
                  className={cn("h-5 w-12 rounded-full", GLASS_SKELETON)}
                />{" "}
                {/* Badge Beta */}
              </div>
              <Skeleton
                className={cn("h-5 w-5 rounded-full", GLASS_SKELETON)}
              />{" "}
              {/* Chevron */}
            </div>

            {/* Content: Rows (Label Kiri - Value Kanan) */}
            <div className="space-y-5">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex justify-between items-center">
                  {/* Label (Kiri, Regular) */}
                  <Skeleton className={cn("h-4 w-24", GLASS_SKELETON)} />
                  {/* Value (Kanan, Lebih Tebal/Bold) */}
                  <Skeleton className={cn("h-4 w-20", GLASS_SKELETON)} />
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right Content Skeleton (Activities) */}
        <div className="lg:col-span-2">
          <Card className={cn("p-6", GLASS_PANEL)}>
            <div className="flex justify-between items-center mb-6">
              <Skeleton className={cn("h-6 w-24", GLASS_SKELETON)} />
              <Skeleton className={cn("h-9 w-32", GLASS_SKELETON)} />
            </div>
            <div className="space-y-6">
              {[1, 2, 3].map((i) => (
                // Activity Item Wrapper
                <div key={i} className="flex gap-4 items-start">
                  <Skeleton
                    className={cn(
                      "w-8 h-8 rounded-full flex-shrink-0",
                      GLASS_SKELETON
                    )}
                  />
                  <div className="flex-1 space-y-2">
                    <Skeleton className={cn("h-4 w-3/4", GLASS_SKELETON)} />
                    {/* Inner Box untuk konten aktivitas */}
                    <div
                      className={cn(
                        "h-20 w-full rounded-md border border-white/10",
                        GLASS_ITEM
                      )}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
