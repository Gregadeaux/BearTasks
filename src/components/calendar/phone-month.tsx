"use client";

import { format, parseISO } from "date-fns";
import { Flag, Plus } from "lucide-react";
import { onDay } from "@/lib/calendar";
import { formatDay } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { MilestoneChip, TaskChip } from "./chips";
import { WEEKDAYS } from "./month-grid";
import type { GridProps } from "./week-row";

const MAX_DOTS = 3;

interface Props extends GridProps {
  weeks: string[][];
  day: string;
  onSelectDay: (day: string) => void;
}

/** Small screens: dots per day, and the chosen day's items below. */
export function PhoneMonth({ weeks, month, today, day, tasks, milestones, onSelectDay, onOpenTask, onOpenMilestone, onPickDay }: Props) {
  const dayTasks = onDay(tasks, day);
  const dayMilestones = milestones.filter((m) => m.date === day);

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-lg border">
        <div aria-hidden className="grid grid-cols-7 bg-muted/50 py-1.5 text-center text-xs font-medium text-muted-foreground">
          {WEEKDAYS.map((d) => (
            <span key={d}>{d[0]}</span>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {weeks.flat().map((d) => {
            const due = onDay(tasks, d);
            const flagged = milestones.some((m) => m.date === d);
            return (
              <button
                key={d}
                type="button"
                aria-label={`${formatDay(d)}, ${due.length} task${due.length === 1 ? "" : "s"}${flagged ? ", milestone" : ""}`}
                aria-pressed={d === day}
                onClick={() => onSelectDay(d)}
                className={cn(
                  "flex h-13 flex-col items-center gap-1 border-t pt-1 text-xs tabular-nums",
                  !d.startsWith(month) && "bg-muted/30 text-muted-foreground",
                  d === day && "bg-primary/10 ring-2 ring-primary/50 ring-inset",
                )}
              >
                <span className={cn("flex size-6 items-center justify-center rounded-full", d === today && "bg-primary font-medium text-primary-foreground")}>
                  {Number(d.slice(8))}
                </span>
                <span className="flex h-2 items-center gap-0.5">
                  {flagged && <Flag className="size-2.5 fill-amber-500 text-amber-500" />}
                  {due.slice(0, MAX_DOTS).map((t) => (
                    <span key={t.id} className={cn("size-1.5 rounded-full", t.completed_at && "opacity-40")} style={{ backgroundColor: t.list.space.color }} />
                  ))}
                  {due.length > MAX_DOTS && <span className="text-[10px] leading-none text-muted-foreground">+</span>}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <section className="space-y-1.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">{format(parseISO(day), "EEEE, MMM d")}</h2>
          <Button variant="ghost" size="sm" onClick={() => onPickDay(day)}>
            <Plus /> Task
          </Button>
        </div>
        {dayMilestones.map((m) => (
          <MilestoneChip key={m.id} milestone={m} className="h-11 w-full px-3 text-sm" onClick={() => onOpenMilestone(m)} />
        ))}
        {dayTasks.map((t) => (
          <TaskChip key={t.id} task={t} className="h-11 px-3 text-sm" onClick={() => onOpenTask(t.id)} />
        ))}
        {!dayTasks.length && !dayMilestones.length && <p className="py-3 text-sm text-muted-foreground">Nothing on this day.</p>}
      </section>
    </div>
  );
}
