import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground shadow hover:bg-primary/80",
        secondary: "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
        destructive: "border-transparent bg-destructive text-destructive-foreground shadow hover:bg-destructive/80",
        outline: "text-foreground",
        brand: 
          "border-transparent bg-[#5A4FB5] text-white shadow hover:bg-[#483D96]",
        
        brandInverse: 
          "bg-white text-[#5A4FB5] border-[#5A4FB5] hover:bg-[#5A4FB5]/10",
        brandSecondary: 
          "border-transparent bg-[#5A4FB5]/10 text-[#5A4FB5] hover:bg-[#5A4FB5]/20",
        brandBlack: 
          "border-transparent bg-[#5A4FB5]/10 text-grey-900 hover:bg-[#5A4FB5]/20",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div 
        // PERUBAHAN DI SINI: Ganti 'rounded-md' jadi 'rounded-full'
        className={cn("rounded-full", badgeVariants({ variant }), className)} 
        {...props} 
    />
  )
}

export { Badge, badgeVariants }