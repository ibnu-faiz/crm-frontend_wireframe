"use client"

import * as React from "react"
import * as AvatarPrimitive from "@radix-ui/react-avatar"
import { cva, type VariantProps } from "class-variance-authority"

// 👇 Import getFullImageUrl yang baru kita buat
import { cn, getFullImageUrl } from "@/lib/utils"

const AvatarImage = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Image>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Image>
>(({ className, src, ...props }, ref) => {
  
  // ✅ PERBAIKAN DI SINI (Baris 19-an)
  // Cek dulu: "Apakah src ini text (string)?"
  // Kalau ya -> Proses pakai getFullImageUrl
  // Kalau bukan (Blob/Undefined) -> Biarkan undefined
  const finalSrc = typeof src === "string" ? getFullImageUrl(src) : undefined;

  return (
    <AvatarPrimitive.Image
      ref={ref}
      src={finalSrc}
      className={cn("aspect-square h-full w-full object-cover", className)}
      {...props}
    />
  )
})
AvatarImage.displayName = AvatarPrimitive.Image.displayName

// --- AVATAR ROOT (TETAP SAMA) ---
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

// --- VARIANT STYLES (TETAP SAMA - SUDAH BAGUS) ---
const avatarFallbackVariants = cva(
  "flex size-full items-center justify-center rounded-full font-bold",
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

interface AvatarFallbackProps
  extends React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Fallback>,
    VariantProps<typeof avatarFallbackVariants> {
  name?: string | null;
}

// --- AVATAR FALLBACK (TETAP SAMA - SUDAH BAGUS) ---
function AvatarFallback({
  className,
  variant,
  name,
  children,
  ...props
}: AvatarFallbackProps) {

  const initials = name
    ? name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .substring(0, 2)
    : null;

  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(avatarFallbackVariants({ variant }), className)}
      {...props}
    >
      {children || initials}
    </AvatarPrimitive.Fallback>
  )
}

export { Avatar, AvatarImage, AvatarFallback }