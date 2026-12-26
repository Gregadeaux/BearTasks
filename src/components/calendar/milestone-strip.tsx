"use client";

import type { Milestone } from "@/types/pm";
import { countdown } from "@/lib/calendar";
import { formatDay } from "@/lib/dates";
import { useToday } from "@/lib/use-today";
import { MilestoneChip } from "./chips";

const MAX_SHOWN = 4;

/** "Kickoff in 12d" for the next few milestones. */
export function MilestoneStrip({ milestones, onSelect }: { milestones: Milestone[]; onSelect: (milestone: Milestone) => void }) {
  const today = useToday();
  const upcoming = today ? milestones.filter((m) => m.date >= today).slice(0, MAX_SHOWN) : [];
  if (!today || !upcoming.length) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {upcoming.map((m) => (
        <MilestoneChip key={m.id} milestone={m} className="h-7 max-w-full rounded-full px-2.5" title={formatDay(m.date)} onClick={() => onSelect(m)}>
          <span className="shrink-0 font-normal opacity-75">{countdown(m.date, today)}</span>
        </MilestoneChip>
      ))}
    </div>
  );
}
