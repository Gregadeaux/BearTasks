"use client";

import { Check } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export const COLORS: { value: string; name: string }[] = [
  { value: "#94a3b8", name: "Gray" },
  { value: "#ef4444", name: "Red" },
  { value: "#f59e0b", name: "Amber" },
  { value: "#10b981", name: "Green" },
  { value: "#14b8a6", name: "Teal" },
  { value: "#3b82f6", name: "Blue" },
  { value: "#6366f1", name: "Indigo" },
  { value: "#8b5cf6", name: "Violet" },
  { value: "#ec4899", name: "Pink" },
];

interface Props {
  value: string;
  onChange: (color: string) => void;
}

export function ColorSwatches({ value, onChange }: Props) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {COLORS.map((c) => (
        <button
          key={c.value}
          type="button"
          aria-label={c.name}
          aria-pressed={c.value === value}
          onClick={() => onChange(c.value)}
          className="flex size-7 items-center justify-center rounded-full text-white"
          style={{ backgroundColor: c.value }}
        >
          {c.value === value && <Check className="size-4" />}
        </button>
      ))}
    </div>
  );
}

/** A dot that opens the swatches. */
export function ColorPicker({ value, onChange, label }: Props & { label: string }) {
  return (
    <Popover>
      <PopoverTrigger aria-label={label} className="flex size-8 shrink-0 items-center justify-center rounded-md hover:bg-muted">
        <span className="size-3.5 rounded-full" style={{ backgroundColor: value }} />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-2">
        <ColorSwatches value={value} onChange={onChange} />
      </PopoverContent>
    </Popover>
  );
}
