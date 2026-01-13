import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

// --- GLASS STYLE CONSTANTS ---
const GLASS_PANEL = "bg-white/40 dark:bg-black/40 backdrop-blur-md border border-white/20 shadow-sm";
const GLASS_SKELETON = "bg-black/5 dark:bg-white/10";
const GLASS_ITEM = "bg-white/20 border border-white/20"; 

export default function ProfileSkeleton() {
  return (
    <div className="p-6 max-w-7xl mx-auto pb-20 min-h-screen">
      {/* 1. Header Page Skeleton (Sesuai layout halaman profil) */}
      <div className="mb-8">
        <Skeleton className={cn("h-8 w-48 mb-2", GLASS_SKELETON)} /> {/* "My Profile" */}
        <Skeleton className={cn("h-4 w-64", GLASS_SKELETON)} /> {/* "Manage your account..." */}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* --- LEFT COLUMN: PROFILE SIDEBAR SKELETON --- */}
        {/* Struktur mengikuti ProfileSidebar.tsx */}
        <div className="lg:col-span-4">
          <Card className={cn("h-full overflow-hidden", GLASS_PANEL)}>
             <CardContent className="p-6 flex flex-col items-center text-center h-full">
               
               {/* Area Avatar */}
               <div className="relative mb-4 mt-4 w-32 h-32">
                 <Skeleton className={cn("w-full h-full rounded-full border-4 border-white/20 shadow-xl", GLASS_SKELETON)} />
               </div>

               {/* Nama User */}
               <Skeleton className={cn("h-7 w-48 mt-4 mb-2", GLASS_SKELETON)} />
               
               {/* Badge Status */}
               <Skeleton className={cn("h-6 w-24 mb-8 rounded-full", GLASS_SKELETON)} />

               {/* Info List (Phone, Location, Email) */}
               {/* Struktur: Icon Box + Text */}
               <div className="w-full space-y-5 border-t border-white/10 pt-8 text-left">
                 {[1, 2, 3].map((i) => (
                   <div key={i} className="flex items-center gap-4">
                      {/* Icon Box Simulation */}
                      <Skeleton className={cn("w-9 h-9 rounded-md", GLASS_SKELETON)} />
                      {/* Text Value */}
                      <Skeleton className={cn("h-4 w-40", GLASS_SKELETON)} />
                   </div>
                 ))}
               </div>

             </CardContent>
          </Card>
        </div>

        {/* --- RIGHT COLUMN: TAB CONTENT SKELETON --- */}
        {/* Struktur mengikuti ProfileTabContent.tsx */}
        <div className="lg:col-span-8">
           <Card className={cn("min-h-[600px] overflow-hidden", GLASS_PANEL)}>
             
             {/* 1. Header & Edit Button */}
             <div className="p-8 pb-0 flex justify-between items-start mb-6">
                <div className="space-y-2">
                   <Skeleton className={cn("h-6 w-48", GLASS_SKELETON)} /> {/* "Personal Information" */}
                   <Skeleton className={cn("h-4 w-64", GLASS_SKELETON)} /> {/* Subtitle */}
                </div>
                <Skeleton className={cn("h-9 w-20 rounded-md", GLASS_SKELETON)} /> {/* Edit Button */}
             </div>

             {/* 2. Form Grid Skeleton */}
             <div className="p-8 pt-0 space-y-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-8 gap-y-6">
                   
                   {/* COLUMN 1: Basic Details */}
                   <div className="space-y-6">
                      {/* Section Header */}
                      <div className="flex items-center gap-2 pb-2 border-b border-white/10">
                         <Skeleton className={cn("w-4 h-4 rounded-full", GLASS_SKELETON)} />
                         <Skeleton className={cn("h-5 w-32", GLASS_SKELETON)} />
                      </div>
                      
                      {/* Inputs */}
                      <div className="space-y-4">
                         {/* Fullname */}
                         <div className="space-y-1.5">
                            <Skeleton className={cn("h-4 w-20", GLASS_SKELETON)} />
                            <div className={cn("h-10 w-full rounded-md", GLASS_ITEM)} />
                         </div>
                         {/* Email (Disabled style) */}
                         <div className="space-y-1.5">
                            <Skeleton className={cn("h-4 w-16", GLASS_SKELETON)} />
                            <div className={cn("h-10 w-full rounded-md opacity-60", GLASS_ITEM)} />
                         </div>
                         {/* Phone */}
                         <div className="space-y-1.5">
                            <Skeleton className={cn("h-4 w-16", GLASS_SKELETON)} />
                            <div className={cn("h-10 w-full rounded-md", GLASS_ITEM)} />
                         </div>
                         {/* Location */}
                         <div className="space-y-1.5">
                            <Skeleton className={cn("h-4 w-20", GLASS_SKELETON)} />
                            <div className={cn("h-10 w-full rounded-md", GLASS_ITEM)} />
                         </div>
                         {/* Bio (Textarea) */}
                         <div className="space-y-1.5">
                            <Skeleton className={cn("h-4 w-10", GLASS_SKELETON)} />
                            <div className={cn("h-32 w-full rounded-md", GLASS_ITEM)} />
                         </div>
                      </div>
                   </div>

                   {/* COLUMN 2: Work Details */}
                   <div className="space-y-6">
                      {/* Section Header */}
                      <div className="flex items-center gap-2 pb-2 border-b border-white/10">
                         <Skeleton className={cn("w-4 h-4 rounded-full", GLASS_SKELETON)} />
                         <Skeleton className={cn("h-5 w-32", GLASS_SKELETON)} />
                      </div>

                      {/* Inputs */}
                      <div className="space-y-4">
                         {/* Department */}
                         <div className="space-y-1.5">
                            <Skeleton className={cn("h-4 w-24", GLASS_SKELETON)} />
                            <div className={cn("h-10 w-full rounded-md", GLASS_ITEM)} />
                         </div>
                         {/* Role */}
                         <div className="space-y-1.5">
                            <Skeleton className={cn("h-4 w-12", GLASS_SKELETON)} />
                            <div className={cn("h-10 w-full rounded-md opacity-60", GLASS_ITEM)} />
                         </div>
                         {/* Joined Date */}
                         <div className="space-y-1.5">
                            <Skeleton className={cn("h-4 w-24", GLASS_SKELETON)} />
                            <div className={cn("h-10 w-full rounded-md opacity-60", GLASS_ITEM)} />
                         </div>
                         {/* Skills (Badge Container) */}
                         <div className="space-y-1.5">
                            <Skeleton className={cn("h-4 w-16", GLASS_SKELETON)} />
                            <div className={cn("min-h-[42px] p-2 rounded-md flex gap-2", GLASS_ITEM)}>
                               <Skeleton className={cn("h-6 w-16 rounded-full", GLASS_SKELETON)} />
                               <Skeleton className={cn("h-6 w-20 rounded-full", GLASS_SKELETON)} />
                               <Skeleton className={cn("h-6 w-12 rounded-full", GLASS_SKELETON)} />
                            </div>
                         </div>
                         {/* Assigned Leads (Badge Container) - Optional simulasi */}
                         <div className="space-y-1.5 mt-8">
                            <Skeleton className={cn("h-4 w-28", GLASS_SKELETON)} />
                            <div className={cn("min-h-[42px] p-2 rounded-md flex gap-2", GLASS_ITEM)}>
                               <Skeleton className={cn("h-6 w-24 rounded-full", GLASS_SKELETON)} />
                               <Skeleton className={cn("h-6 w-32 rounded-full", GLASS_SKELETON)} />
                            </div>
                         </div>
                      </div>
                   </div>

                </div>
             </div>

           </Card>
        </div>
      </div>
    </div>
  )
}