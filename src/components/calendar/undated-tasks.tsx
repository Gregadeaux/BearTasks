"use client";

import { ChevronRight } from "lucide-react";
import type { CalendarTask } from "@/types/pm";
import { DateField } from "@/components/tasks/date-field";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

interface Props {
  tasks: CalendarTask[];
  onOpen: (id: string) => void;
  onSchedule: (id: string, day: string) => void;
}

/** Open tasks the calendar can't place yet. */
export function UndatedTasks({ tasks, onOpen, onSchedule }: Props) {
  if (!tasks.length) return null;
  return (
    <Collapsible className="rounded-lg border">
      <CollapsibleTrigger className="group flex h-10 w-full items-center gap-2 px-3 text-sm font-medium">
        <ChevronRight className="size-4 transition-transform group-data-panel-open:rotate-90" />
        No date <span className="font-normal text-muted-foreground tabular-nums">{tasks.length}</span>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <ul className="max-h-80 divide-y overflow-y-auto border-t">
          {tasks.map((task) => (
            <li key={task.id} className="flex min-h-11 items-center gap-2 px-3">
              <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: task.status.color }} />
              <button type="button" onClick={() => onOpen(task.id)} className="min-w-0 flex-1 truncate py-2 text-left text-sm hover:underline">
                {task.title}
              </button>
              <span className="hidden max-w-48 truncate text-xs text-muted-foreground sm:block">
                {task.list.space.name} / {task.list.name}
              </span>
              <DateField label="Due date" value={null} onChange={(day) => day && onSchedule(task.id, day)} />
            </li>
          ))}
        </ul>
      </CollapsibleContent>
    </Collapsible>
  );
}
