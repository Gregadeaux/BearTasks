"use client";

import { useState } from "react";
import type { CalendarTask, Milestone } from "@/types/pm";
import { layoutWeek, onDay } from "@/lib/calendar";
import { formatDay } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { MilestoneChip, TaskChip } from "./chips";

const MAX_LANES = 4;

export interface GridProps {
  month: string;
  today: string;
  tasks: CalendarTask[];
  milestones: Milestone[];
  onOpenTask: (id: string) => void;
  onOpenMilestone: (milestone: Milestone) => void;
  onPickDay: (day: string) => void;
}

interface Props extends GridProps {
  days: string[];
  onDragTask: (task: CalendarTask, day: string) => void;
  onDropDay: (day: string) => void;
}

/** One week: clickable day cells underneath, bars laid over them. */
export function WeekRow(props: Props) {
  const { days, month, today, tasks, onOpenTask, onOpenMilestone, onPickDay, onDragTask, onDropDay } = props;
  const [overCol, setOverCol] = useState<number | null>(null);
  const { segments, hidden } = layoutWeek(tasks, days, MAX_LANES);
  const milestones = days.map((day) => props.milestones.filter((m) => m.date === day));
  const milestoneRows = Math.max(...milestones.map((m) => m.length));

  /** Measured from the pointer, so bars never get in the way of a drop. */
  const columnAt = (e: React.DragEvent, element: Element = e.currentTarget, columns = 7) => {
    const box = element.getBoundingClientRect();
    return Math.min(columns - 1, Math.max(0, Math.floor(((e.clientX - box.left) / box.width) * columns)));
  };

  return (
    <div
      className="relative border-t"
      onDragOver={(e) => {
        e.preventDefault();
        setOverCol(columnAt(e));
      }}
      onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setOverCol(null)}
      onDrop={(e) => {
        e.preventDefault();
        setOverCol(null);
        onDropDay(days[columnAt(e)]);
      }}
    >
      <div className="absolute inset-0 grid grid-cols-7">
        {days.map((day, col) => (
          <button
            key={day}
            type="button"
            aria-label={`Add task on ${formatDay(day)}`}
            aria-current={day === today ? "date" : undefined}
            onClick={() => onPickDay(day)}
            className={cn(
              "flex items-start border-l p-1 text-xs tabular-nums first:border-l-0 hover:bg-muted/50",
              !day.startsWith(month) && "bg-muted/30 text-muted-foreground",
              overCol === col && "bg-primary/10 ring-2 ring-primary/40 ring-inset",
            )}
          >
            <span className={cn("flex size-5 items-center justify-center rounded-full", day === today && "bg-primary font-medium text-primary-foreground")}>
              {Number(day.slice(8))}
            </span>
          </button>
        ))}
      </div>

      <div className="pointer-events-none relative grid min-h-28 auto-rows-min grid-cols-7 content-start gap-y-0.5 pt-7 pb-1.5 *:pointer-events-auto *:mx-0.5 *:min-w-0">
        {milestones.flatMap((list, col) =>
          list.map((m, row) => (
            <MilestoneChip key={m.id} milestone={m} style={{ gridColumn: col + 1, gridRow: row + 1 }} onClick={() => onOpenMilestone(m)} />
          )),
        )}
        {segments.map((s) => {
          const task = tasks.find((t) => t.id === s.id)!;
          return (
            <div key={s.id} style={{ gridColumn: `${s.colStart + 1} / ${s.colEnd + 2}`, gridRow: milestoneRows + s.lane + 1 }}>
              <TaskChip
                task={task}
                continuesLeft={s.continuesLeft}
                continuesRight={s.continuesRight}
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.effectAllowed = "move";
                  e.dataTransfer.setData("text/plain", task.title); // Firefox needs some data to start a drag
                  onDragTask(task, days[s.colStart + columnAt(e, e.currentTarget, s.colEnd - s.colStart + 1)]);
                }}
                onClick={() => onOpenTask(task.id)}
              />
            </div>
          );
        })}
        {hidden.map(
          (count, col) =>
            count > 0 && (
              <div key={days[col]} style={{ gridColumn: col + 1, gridRow: milestoneRows + MAX_LANES + 1 }}>
                <Popover>
                  <PopoverTrigger className="h-5 w-full rounded px-1.5 text-left text-xs text-muted-foreground hover:bg-muted">+{count} more</PopoverTrigger>
                  <PopoverContent align="start" className="max-h-80 w-64 gap-1 overflow-y-auto p-2">
                    <p className="px-1 text-sm font-medium">{formatDay(days[col])}</p>
                    {onDay(tasks, days[col]).map((t) => (
                      <TaskChip key={t.id} task={t} className="h-8 shrink-0" onClick={() => onOpenTask(t.id)} />
                    ))}
                  </PopoverContent>
                </Popover>
              </div>
            ),
        )}
      </div>
    </div>
  );
}
