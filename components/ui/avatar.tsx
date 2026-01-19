"use client"

import * as React from "react"
import * as AvatarPrimitive from "@radix-ui/react-avatar"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

// --- AVATAR IMAGE (LOGIC ANDA - AMAN) ---
const AvatarImage = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Image>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Image>
>(({ className, src, ...props }, ref) => {
  
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
  
  let finalSrc = src;

  if (typeof src === "string") {
    if (src.startsWith("/public") || src.startsWith("/uploads")) {
      finalSrc = `${apiUrl}${src}`;
    }
  }

  return (
    <AvatarPrimitive.Image
      ref={ref}
      src={finalSrc}
      className={cn("aspect-square h-full w-full", className)}
      {...props}
    />
  )
})
AvatarImage.displayName = AvatarPrimitive.Image.displayName

// --- AVATAR ROOT ---
function Avatar({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Root>) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      className={cn(
        "relative flex size-8 shrink-0 overflow-hidden rounded-full",
        className
      )}
      {...props}
    />
  )
}

// --- VARIANT STYLES ---
const avatarFallbackVariants = cva(
  "flex size-full items-center justify-center rounded-full font-bold", // Tambah font-bold biar inisial tebal
  {
    variants: {
      variant: {
        default: "bg-muted text-muted-foreground",
        brand: "bg-[#5A4FB5] text-white",
        brandSoft: "bg-[#5A4FB5]/10 text-[#5A4FB5]",
        outline: "border border-gray-200 bg-transparent text-gray-600",
        danger: "bg-red-100 text-red-600",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

// --- INTERFACE PROPS BARU ---
// Kita tambahkan prop optional 'name' bertipe string
interface AvatarFallbackProps
  extends React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Fallback>,
    VariantProps<typeof avatarFallbackVariants> {
  name?: string | null; // Prop Tambahan untuk Auto Inisial
}

// --- AVATAR FALLBACK (DENGAN LOGIC OTOMATIS) ---
function AvatarFallback({
  className,
  variant,
  name,      // Ambil prop name
  children,  // Ambil children (isi manual)
  ...props
}: AvatarFallbackProps) {

  // LOGIC: Generate Inisial
  // 1. Jika ada prop 'name', kita proses.
  // 2. Split spasi -> Ambil huruf pertama -> Join -> Uppercase
  const initials = name
    ? name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .substring(0, 2) // OPSI: Batasi maks 2 huruf (misal "M I F" jadi "MI"). Hapus baris ini kalau mau semua huruf.
    : null;

  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(avatarFallbackVariants({ variant }), className)}
      {...props}
    >
      {/* Prioritas: Jika ada children manual, pakai children. Jika tidak, pakai inisial dari name. */}
      {children || initials}
    </AvatarPrimitive.Fallback>
  )
}

export { Avatar, AvatarImage, AvatarFallback }