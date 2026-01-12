import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";

// 1. SKELETON FOR KANBAN COLUMN (GRID VIEW)
export function KanbanColumnSkeleton() {
  return (
    <div className="flex-shrink-0 w-80 flex flex-col gap-4">
      {/* 1. HEADER SKELETON */}
      {/* Mengikuti style header kanban: bg-white rounded-xl border shadow-sm */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
        <div className="flex flex-col gap-2">
           <Skeleton className="h-5 w-24" /> {/* Title (misal: Lead In) */}
           <Skeleton className="h-3 w-32" /> {/* Subtitle (IDR... • Leads) */}
        </div>
        
        {/* Icon Plus Bulat di kanan */}
        <Skeleton className="h-8 w-8 rounded-full" />
      </div>

      {/* 2. CARDS CONTAINER */}
      <div className="flex-1 flex flex-col space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm space-y-3">
            
            {/* Header Card: Title & Company */}
            <div className="space-y-1.5">
               <Skeleton className="h-5 w-3/4 rounded-md" /> {/* Lead Title */}
               <Skeleton className="h-3 w-1/2" /> {/* Company Name */}
            </div>

            {/* Value (Besar) */}
            <Skeleton className="h-6 w-28 rounded-md" />

            {/* Tags (Priority & Client) */}
            <div className="flex items-center gap-2">
               <Skeleton className="h-5 w-20 rounded-full" />
               <Skeleton className="h-5 w-16 rounded-full" />
            </div>

            {/* Footer: Date & Avatar */}
            <div className="pt-3 border-t border-gray-100 flex items-center justify-between mt-auto">
               <div className="flex items-center gap-2">
                  <Skeleton className="h-3 w-3 rounded-full" /> {/* Icon Date */}
                  <Skeleton className="h-3 w-16" /> {/* Text Date */}
               </div>
               
               {/* Avatar Group */}
               <div className="flex -space-x-2">
                  <Skeleton className="h-6 w-6 rounded-full border-2 border-white bg-gray-200" />
                  <Skeleton className="h-6 w-6 rounded-full border-2 border-white bg-gray-200" />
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
  // Kita render 3 blok stage sebagai simulasi (misal: Lead In, Contact Made, Need ID)
  return (
    <div className="space-y-4 pb-20">
      {[...Array(3)].map((_, stageIndex) => (
        <div 
          key={stageIndex} 
          className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden"
        >
          {/* A. STAGE HEADER (Mirip 'Contact Made' di gambar) */}
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-white">
            <div className="flex items-center gap-4">
              {/* Indikator Warna Garis Vertikal (Biru/Ungu) */}
              <Skeleton className="w-1.5 h-10 rounded-full" />
              
              <div className="flex flex-col gap-2">
                <Skeleton className="h-5 w-32" /> {/* Judul Stage */}
                <Skeleton className="h-3 w-40" /> {/* Info IDR & Leads */}
              </div>
            </div>

            {/* Tombol Plus & Chevron di Kanan */}
            <div className="flex items-center gap-2">
               <Skeleton className="h-5 w-20 rounded-full" /> {/* Pagination/Filter Badge */}
               <Skeleton className="h-8 w-8 rounded-full" /> {/* Tombol Plus */}
            </div>
          </div>

          {/* B. TABLE HEADER STRIP (Lead Details, Value, dll) */}
          <div className="bg-gray-50/50 px-6 py-2 border-b border-gray-200">
             <div className="grid grid-cols-12 gap-4">
                <div className="col-span-4"><Skeleton className="h-3 w-20" /></div>
                <div className="col-span-3"><Skeleton className="h-3 w-16" /></div>
                <div className="col-span-2"><Skeleton className="h-3 w-20" /></div>
                <div className="col-span-2"><Skeleton className="h-3 w-24" /></div>
                <div className="col-span-1"><Skeleton className="h-3 w-10 ml-auto" /></div>
             </div>
          </div>

          {/* C. ROW ITEMS (Isi Leads) */}
          <div className="divide-y divide-gray-100">
            {/* Render 2 baris lead per stage biar tidak terlalu panjang */}
            {[...Array(2)].map((_, rowIndex) => (
              <div key={rowIndex} className="grid grid-cols-12 gap-3 px-6 py-4 items-center">
                 
                 {/* 1. Lead Details (Judul + PT) */}
                 <div className="col-span-4 flex flex-col gap-2">
                    <Skeleton className="h-5 w-3/4 rounded-md" /> 
                    <Skeleton className="h-3 w-1/2" /> 
                 </div>

                 {/* 2. Value */}
                 <div className="col-span-3">
                    <Skeleton className="h-5 w-24 rounded-md" />
                 </div>

                 {/* 3. Priority & Label */}
                 <div className="col-span-2 flex flex-col gap-2 items-start">
                    <Skeleton className="h-5 w-20 rounded-full" />
                    <Skeleton className="h-5 w-16 rounded-full" />
                 </div>

                 {/* 4. Dates & Team */}
                 <div className="col-span-2 flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                       <Skeleton className="h-3 w-3 rounded-full" />
                       <Skeleton className="h-3 w-20" />
                    </div>
                    <div className="flex -space-x-2">
                       <Skeleton className="h-6 w-6 rounded-full border-2 border-white bg-gray-200" />
                       <Skeleton className="h-6 w-6 rounded-full border-2 border-white bg-gray-200" />
                    </div>
                 </div>

                 {/* 5. Action */}
                 <div className="col-span-1 flex justify-end">
                    <Skeleton className="h-8 w-8 rounded-full" />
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
// This component decides which skeleton to show based on viewMode
export function LeadsLoadingState({ viewMode }: { viewMode: "grid" | "list" }) {
  if (viewMode === "list") {
    return <LeadsListSkeleton />;
  }

  // Grid Mode: Show 4 Kanban Columns side by side
  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {[...Array(4)].map((_, i) => (
        <KanbanColumnSkeleton key={i} />
      ))}
    </div>
  );
}

export function LeadDetailSkeleton() {
  return (
    <div className="p-6">
      {/* 1. Back Button */}
      <div className="flex items-center gap-3 mb-4">
        <Skeleton className="w-9 h-9 rounded-full" /> 
        <Skeleton className="h-4 w-24" /> 
      </div>

      {/* 2. Header Card */}
      <Card className="mb-3 p-6">
        {/* Top Row: Title & Actions */}
        <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
                <Skeleton className="w-10 h-10 rounded-full" /> {/* Icon Globe */}
                <div className="space-y-2">
                    <Skeleton className="h-8 w-64" /> {/* Lead Title */}
                    <Skeleton className="h-4 w-32" /> {/* Company Name */}
                </div>
            </div>
            
            <div className="flex items-center gap-2">
                <Skeleton className="h-9 w-32" /> {/* Status Btn */}
                <Skeleton className="h-9 w-20" /> {/* Badge */}
                <Skeleton className="h-9 w-9 rounded-md" /> {/* Delete Btn */}
            </div>
        </div>

        {/* Bottom Row: Team Info */}
        <div className="flex gap-8 mt-6">
            <div className="flex gap-2 items-center">
                <Skeleton className="w-4 h-4 rounded-full" />
                <div className="space-y-1">
                    <Skeleton className="h-3 w-16" />
                    <Skeleton className="h-4 w-24" />
                </div>
            </div>
            <div className="flex gap-2 items-center">
                <Skeleton className="w-4 h-4 rounded-full" />
                <div className="space-y-1">
                    <Skeleton className="h-3 w-16" />
                    <Skeleton className="h-4 w-32" />
                </div>
            </div>
        </div>
      </Card>

      {/* 3. Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        
        {/* Left Sidebar Skeleton (Summary) */}
        <div className="lg:col-span-1">
           <Card className="p-6">
              <Skeleton className="h-6 w-32 mb-6" /> {/* Title "Summary" */}
              <div className="space-y-6">
                 {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="space-y-2">
                       <Skeleton className="h-3 w-20" /> {/* Label */}
                       <Skeleton className="h-5 w-full" /> {/* Value */}
                    </div>
                 ))}
              </div>
           </Card>
        </div>

        {/* Right Content Skeleton (Activities) */}
        <div className="lg:col-span-2">
           <Card className="p-6">
              <div className="flex justify-between items-center mb-6">
                 <Skeleton className="h-6 w-24" /> {/* Tab Trigger */}
                 <Skeleton className="h-9 w-32" /> {/* Add Button */}
              </div>
              <div className="space-y-6">
                 {/* Simulate Activity Items */}
                 {[1, 2, 3].map((i) => (
                    <div key={i} className="flex gap-4 items-start">
                       <Skeleton className="w-8 h-8 rounded-full flex-shrink-0" />
                       <div className="flex-1 space-y-2">
                          <Skeleton className="h-4 w-3/4" />
                          <Skeleton className="h-20 w-full rounded-md" />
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