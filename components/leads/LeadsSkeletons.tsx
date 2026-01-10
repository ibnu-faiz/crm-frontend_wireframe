import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";

// 1. SKELETON FOR KANBAN COLUMN (GRID VIEW)
export function KanbanColumnSkeleton() {
  return (
    <div className="flex-shrink-0 w-80 flex flex-col h-full bg-gray-100/50 rounded-xl p-3 border border-gray-200">
      {/* Header Column */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
           <Skeleton className="h-4 w-4 rounded-full" /> {/* Dot Indicator */}
           <Skeleton className="h-5 w-24" /> {/* Status Title */}
           <Skeleton className="h-5 w-8 rounded-full" /> {/* Count Badge */}
        </div>
        <Skeleton className="h-8 w-8 rounded-md" /> {/* Button Option */}
      </div>

      {/* Cards inside Column */}
      <div className="space-y-3 flex-1 overflow-hidden">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="p-4 space-y-3 bg-white shadow-sm border-gray-200">
            <div className="flex justify-between items-start">
               <div className="space-y-2 w-full">
                  <Skeleton className="h-4 w-16" /> {/* Badge Priority */}
                  <Skeleton className="h-5 w-3/4" /> {/* Title */}
                  <Skeleton className="h-3 w-1/2" /> {/* Company */}
               </div>
               <Skeleton className="h-8 w-8 rounded-full" /> {/* Avatar */}
            </div>
            <div className="pt-2 border-t flex justify-between items-center">
               <Skeleton className="h-4 w-20" /> {/* Value */}
               <Skeleton className="h-4 w-16" /> {/* Date */}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

// 2. SKELETON FOR LIST VIEW (TABLE ROWS)
export function LeadsListSkeleton() {
  return (
    <div className="w-full bg-white rounded-lg border shadow-sm overflow-hidden">
      {/* Table Header */}
      <div className="flex items-center px-6 py-3 border-b bg-gray-50 gap-4">
        <Skeleton className="h-4 w-8" />   {/* Checkbox/No */}
        <Skeleton className="h-4 w-32" />  {/* Lead Name */}
        <Skeleton className="h-4 w-24" />  {/* Company */}
        <Skeleton className="h-4 w-24" />  {/* Value */}
        <Skeleton className="h-4 w-20" />  {/* Status */}
        <Skeleton className="h-4 w-24 ml-auto" /> {/* Assignee */}
      </div>

      {/* Table Body Rows */}
      {[...Array(8)].map((_, i) => (
        <div key={i} className="flex items-center px-6 py-4 border-b gap-4">
           <Skeleton className="h-4 w-8" />
           <div className="space-y-1 w-32">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-3 w-20" />
           </div>
           <Skeleton className="h-4 w-24" />
           <Skeleton className="h-4 w-24" />
           <Skeleton className="h-6 w-20 rounded-full" />
           <div className="flex items-center -space-x-2 ml-auto">
              <Skeleton className="h-8 w-8 rounded-full border-2 border-white" />
              <Skeleton className="h-8 w-8 rounded-full border-2 border-white" />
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
    <div className="flex gap-4 h-full overflow-hidden px-6">
      <KanbanColumnSkeleton />
      <KanbanColumnSkeleton />
      <KanbanColumnSkeleton />
      <KanbanColumnSkeleton />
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