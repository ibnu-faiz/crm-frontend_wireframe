import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-full text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        // --- 1. VARIAN BAWAAN SHADCN (JANGAN DIHAPUS) ---
        default: "bg-primary text-primary-foreground shadow hover:bg-primary/90",
        destructive: "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
        
        // 👇 INI YANG TADI HILANG (Outline Standar Putih/Abu)
        outline: "border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground",
        
        secondary: "bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",

        // --- 2. VARIAN TAMBAHAN KITA (UNGU CMLABS) ---
        brand: "bg-[#5A4FB5] text-white border border-white/20 shadow-sm hover:bg-[#483F90] active:scale-95 transition-all",
        brandInverse: "bg-white text-[#5A4FB5] border border-[#5A4FB5]/20 shadow-sm hover:bg-[#5A4FB5]/5 active:scale-95 transition-all",
        brandOutline: "border border-[#5A4FB5] text-[#5A4FB5] bg-white hover:bg-[#5A4FB5]/10 active:scale-95 transition-all",
        brandGhost: "text-[#5A4FB5] hover:bg-[#5A4FB5]/10 active:scale-95 transition-all",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 px-3 text-xs",
        lg: "h-10 px-8",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }