"use client";

import { Check } from "lucide-react";
import type { StatusRow } from "@/types/pm";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

interface Props {
  statuses: StatusRow[];
  value: string;
  onChange: (statusId: string) => void;
  label: string;
  /** also show the status name in the trigger */
  showName?: boolean;
}

/** The colored dot on a task; opens the workflow. */
export function StatusMenu({ statuses, value, onChange, label, showName = false }: Props) {
  const current = statuses.find((s) => s.id === value);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={label}
        className={cn(
          "flex shrink-0 items-center gap-2 rounded-md text-sm hover:bg-muted",
          showName ? "h-8 border px-2.5" : "size-9 justify-center",
        )}
      >
        <span className="size-3 rounded-full" style={{ backgroundColor: current?.color }} />
        {showName && current?.name}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-48">
        {statuses.map((s) => (
          <DropdownMenuItem key={s.id} onClick={() => s.id !== value && onChange(s.id)}>
            <span className="size-2.5 rounded-full" style={{ backgroundColor: s.color }} />
            <span className="min-w-0 flex-1 truncate">{s.name}</span>
            {s.id === value && <Check />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
