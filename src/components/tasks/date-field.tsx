"use client";

import { useState } from "react";
import { CalendarDays, X } from "lucide-react";
import { formatDay, toDate, toISODate } from "@/lib/dates";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

interface Props {
  label: string;
  value: string | null;
  /** selectable range, yyyy-MM-dd */
  min?: string | null;
  max?: string | null;
  onChange: (value: string | null) => void;
}

export function DateField({ label, value, min = null, max = null, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const from = toDate(min);
  const to = toDate(max);

  return (
    <span className="flex items-center">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={<Button variant="outline" size="sm" className="font-normal" aria-label={value ? `${label}: ${formatDay(value)}` : label} />}
        >
          <CalendarDays /> {value ? formatDay(value) : <span className="text-muted-foreground">{label}</span>}
        </PopoverTrigger>
        <PopoverContent align="start" className="w-auto p-0">
          <Calendar
            mode="single"
            selected={toDate(value)}
            defaultMonth={toDate(value) ?? from ?? to}
            disabled={[...(from ? [{ before: from }] : []), ...(to ? [{ after: to }] : [])]}
            onSelect={(day) => {
              onChange(toISODate(day));
              setOpen(false);
            }}
          />
        </PopoverContent>
      </Popover>
      {value && (
        <Button variant="ghost" size="icon-sm" aria-label={`Clear ${label.toLowerCase()}`} onClick={() => onChange(null)}>
          <X />
        </Button>
      )}
    </span>
  );
}
