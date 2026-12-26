import { Flag } from "lucide-react";
import type { CalendarTask, Milestone } from "@/types/pm";
import { cn } from "@/lib/utils";

interface TaskChipProps extends React.ComponentProps<"button"> {
  task: CalendarTask;
  continuesLeft?: boolean;
  continuesRight?: boolean;
}

/** A task as a bar in its space's color, with its status as the dot. */
export function TaskChip({ task, continuesLeft, continuesRight, className, ...props }: TaskChipProps) {
  const { space } = task.list;
  return (
    <button
      type="button"
      title={`${task.title} · ${task.status.name} · ${space.name} / ${task.list.name}`}
      style={{ backgroundColor: `color-mix(in oklab, ${space.color} 20%, var(--background))` }}
      className={cn(
        "flex h-6 w-full min-w-0 items-center gap-1.5 rounded-md px-1.5 text-left text-xs hover:brightness-95",
        continuesLeft && "rounded-l-none",
        continuesRight && "rounded-r-none",
        task.completed_at && "line-through opacity-60",
        className,
      )}
      {...props}
    >
      <span aria-hidden className="size-2 shrink-0 rounded-full" style={{ backgroundColor: task.status.color }} />
      <span className="truncate">{task.title}</span>
    </button>
  );
}

export function MilestoneChip({ milestone, className, children, ...props }: React.ComponentProps<"button"> & { milestone: Milestone }) {
  return (
    <button
      type="button"
      title={milestone.space ? `${milestone.title} · ${milestone.space.name}` : milestone.title}
      className={cn(
        "flex h-6 min-w-0 items-center gap-1 rounded-md bg-amber-100 px-1.5 text-left text-xs font-medium text-amber-900 hover:bg-amber-200 dark:bg-amber-950 dark:text-amber-200 dark:hover:bg-amber-900",
        className,
      )}
      {...props}
    >
      <Flag aria-label="Milestone" className="size-3 shrink-0" />
      <span className="truncate">{milestone.title}</span>
      {children}
    </button>
  );
}
