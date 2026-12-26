"use client";

import { useRef } from "react";
import type { CalendarTask } from "@/types/pm";
import { shiftDates } from "@/lib/calendar";
import type { DatePatch } from "./use-calendar";
import { WeekRow, type GridProps } from "./week-row";

export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

interface Props extends GridProps {
  weeks: string[][];
  onReschedule: (id: string, patch: DatePatch) => void;
}

/** The desktop month: bars you can drag to another day. */
export function MonthGrid({ weeks, onReschedule, ...grid }: Props) {
  const drag = useRef<{ task: CalendarTask; day: string } | null>(null);

  const drop = (day: string) => {
    const from = drag.current;
    drag.current = null;
    if (from && from.day !== day) onReschedule(from.task.id, shiftDates(from.task, from.day, day));
  };

  return (
    <div className="overflow-hidden rounded-lg border" onDragEnd={() => (drag.current = null)}>
      <div aria-hidden className="grid grid-cols-7 bg-muted/50 py-1.5 text-center text-xs font-medium text-muted-foreground">
        {WEEKDAYS.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      {weeks.map((days) => (
        <WeekRow key={days[0]} {...grid} days={days} onDragTask={(task, day) => (drag.current = { task, day })} onDropDay={drop} />
      ))}
    </div>
  );
}
