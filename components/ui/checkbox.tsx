"use client"

import * as React from "react"
import * as CheckboxPrimitive from "@radix-ui/react-checkbox"
import { CheckIcon } from "lucide-react"

import { cn } from "@/lib/utils"

function Checkbox({
  className,
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        // BASE STYLES
        "peer size-4 shrink-0 rounded-[4px] border border-input shadow-xs outline-none transition-shadow",
        "disabled:cursor-not-allowed disabled:opacity-50",
        
        // FOCUS STYLES
        "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
        
        // ERROR STYLES
        "aria-invalid:ring-destructive/20 aria-invalid:border-destructive dark:aria-invalid:ring-destructive/40",

        // --- WARNA CHECKED (BAGIAN YANG DIUBAH) ---
        // Ganti bg-primary jadi bg-[#5A4FB5]
        // Ganti border-primary jadi border-[#5A4FB5]
        // Ganti text-primary-foreground jadi text-white
        "data-[state=checked]:bg-[#5A4FB5] data-[state=checked]:border-[#5A4FB5] data-[state=checked]:text-white",
        
        // DARK MODE ADJUSTMENT (Opsional, agar tetap ungu di dark mode)
        "dark:data-[state=checked]:bg-[#5A4FB5] dark:data-[state=checked]:border-[#5A4FB5] dark:data-[state=checked]:text-white",

        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-content-center text-current transition-none"
      >
        <CheckIcon className="size-3.5" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }