"use client";

import * as React from "react";
import { Check, X } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Command,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/components/ui/command"; // Ini sekarang akan ditemukan
import { Command as CommandPrimitive } from "cmdk"; // Ini juga

type Option = {
  value: string;
  label: string;
};

interface MultiSelectProps {
  options: Option[];
  selected: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

export function MultiSelect({
  options,
  selected,
  onChange,
  placeholder = "Select...",
  className,
  disabled,
  ...props
}: MultiSelectProps) {
  const [open, setOpen] = React.useState(false);

  const handleUnselect = (value: string) => {
    if (disabled) return;
    onChange(selected.filter((s) => s !== value));
  };

  const handleSelect = (value: string) => {
    if (disabled) return;
    onChange([...selected, value]);
  };

  return (
    <CommandPrimitive
      className={`overflow-visible bg-transparent w-full min-w-0 ${className}`}
      {...props}
    >
      <div
        className={`group rounded-md border border-gray-200 bg-white px-3 py-2 text-sm ring-offset-background focus-within:ring-[1px] focus-within:ring-[#CAA9FF]/50 focus-within:border-[#CAA9FF] transition-all ${
          disabled ? "cursor-not-allowed opacity-50 bg-gray-50" : ""
        }`}
      >
        <div className="flex flex-wrap gap-1">
          {selected.map((value) => {
            const label = options.find((opt) => opt.value === value)?.label;
            return (
              <Badge
                key={value}
                variant="secondary"
                className="gap-1 rounded-sm bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-200 flex items-center max-w-[150px]"
              >
                <span className="truncate">{label}</span>
                <button
                  type="button"
                  className="rounded-full outline-none ring-offset-background focus:ring-2 focus:ring-ring focus:ring-offset-2"
                  // --- PERBAIKAN TIPE 'any' ---
                  onKeyDown={(e: React.KeyboardEvent) => {
                    if (e.key === "Enter") {
                      handleUnselect(value);
                    }
                  }}
                  // --- PERBAIKAN TIPE 'any' ---
                  onMouseDown={(e: React.MouseEvent) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  onClick={() => handleUnselect(value)}
                  disabled={disabled}
                >
                  <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                </button>
              </Badge>
            );
          })}
          {/* Input palsu */}
          <CommandPrimitive.Input
            placeholder={placeholder}
            className="ml-2 flex-1 bg-transparent p-0 text-sm outline-none placeholder:text-muted-foreground"
            onFocus={() => !disabled && setOpen(true)}
            onBlur={() => setOpen(false)}
            disabled={disabled}
          />
        </div>
      </div>
      <div className="relative mt-2">
        {open && !disabled && (
          <CommandList className="absolute top-0 z-50 w-full rounded-md border bg-popover text-popover-foreground shadow-md outline-none animate-in">
            <CommandGroup>
              {options.map((option) => {
                const isSelected = selected.includes(option.value);
                return (
                  <CommandItem
                    key={option.value}
                    onMouseDown={(e: React.MouseEvent) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                    onSelect={() => {
                      if (isSelected) handleUnselect(option.value);
                      else handleSelect(option.value);
                    }}
                    className={`cursor-pointer px-2 py-1.5 rounded-sm text-sm flex items-center gap-2 ${
                      isSelected
                        ? "bg-[#5A4FB5]/10 text-[#5A4FB5] font-medium"
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    {/* KOTAK CHECKBOX */}
                    <div
                      className={`w-4 h-4 border rounded flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? "bg-[#5A4FB5] border-[#5A4FB5] text-white" // Text white agar ikon ceklis putih
                          : "border-gray-300"
                      }`}
                    >
                      {/* Ganti kotak putih dengan Icon Check */}
                      {isSelected && (
                        <Check className="w-3 h-3 text-white" strokeWidth={2} />
                      )}
                    </div>

                    <span className="truncate">{option.label}</span>
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </CommandList>
        )}
      </div>
    </CommandPrimitive>
  );
}
