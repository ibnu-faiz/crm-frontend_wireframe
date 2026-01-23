import * as React from "react";

import { cn } from "@/lib/utils";

function Input({
  className,
  type,
  // 👇 1. Tambahkan default value di sini
  autoComplete = "off", 
  ...props
}: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      // 👇 2. Pasang property-nya di elemen input
      autoComplete={autoComplete} 
      className={cn(
        // 1. DEFAULT: Tetap 'border-input' (abu-abu tipis bawaan)
        "file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 border-input h-9 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",

        // 2. SAAT FOKUS: Ubah border dan ring jadi #CAA9FF
        "focus-visible:border-[#CAA9FF] focus-visible:ring-[#CAA9FF]/50 focus-visible:ring-[1px]",

        "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
        className
      )}
      {...props}
    />
  );
}

export { Input };