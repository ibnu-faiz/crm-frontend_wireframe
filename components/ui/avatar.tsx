"use client"

import * as React from "react"
import * as AvatarPrimitive from "@radix-ui/react-avatar"
import { cva, type VariantProps } from "class-variance-authority" // 1. Import CVA

import { cn } from "@/lib/utils"

// --- AVATAR IMAGE (Tidak Diganggu, Sesuai Logic Anda) ---
const AvatarImage = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Image>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Image>
>(({ className, src, ...props }, ref) => {
  
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
  
  // Default: gunakan src apa adanya
  let finalSrc = src;

  // LOGIC FIX: Cek dulu apakah 'src' itu sebuah TEXT (string)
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

// --- 2. DEFINISI VARIANT UNTUK FALLBACK ---
const avatarFallbackVariants = cva(
  "flex size-full items-center justify-center rounded-full", // Base Styles
  {
    variants: {
      variant: {
        default: "bg-muted text-muted-foreground", // Abu-abu Bawaan
        
        // --- Custom Variants ---
        brand: "bg-[#5A4FB5] text-white", // Ungu Solid
        brandSoft: "bg-[#5A4FB5]/10 text-[#5A4FB5]", // Ungu Transparan (Glass)
        outline: "border border-gray-200 bg-transparent text-gray-600", // Garis tipis
        danger: "bg-red-100 text-red-600", // Merah
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

// --- 3. UPDATE AVATAR FALLBACK ---
function AvatarFallback({
  className,
  variant, // Terima props variant
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Fallback> & VariantProps<typeof avatarFallbackVariants>) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      // Gabungkan variant dengan className
      className={cn(avatarFallbackVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Avatar, AvatarImage, AvatarFallback }