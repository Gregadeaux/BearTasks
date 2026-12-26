"use client";

import Link from "next/link";
import type { MyTask } from "@/types/pm";
import { DUE_BUCKETS, dueBucket } from "@/lib/dates";
import { useToday } from "@/lib/use-today";
import { cn } from "@/lib/utils";
import { DueDate, PriorityFlag } from "./task-meta";

/** Everything assigned to you, by when it's due. */
export function MyTasks({ tasks }: { tasks: MyTask[] }) {
  const today = useToday();
  if (!today) return null;
  if (!tasks.length) {
    return (
      <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
        Nothing assigned to you right now.
      </p>
    );
  }
  return (
    <div className="space-y-6">
      {DUE_BUCKETS.map(({ key, label }) => {
        const group = tasks.filter((t) => dueBucket(t.due_date, today) === key);
        if (!group.length) return null;
        return (
          <section key={key}>
            <h2 className={cn("mb-1.5 text-sm font-semibold", key === "overdue" && "text-destructive")}>
              {label} <span className="font-normal text-muted-foreground tabular-nums">{group.length}</span>
            </h2>
            <ul className="divide-y rounded-lg border">
              {group.map((task) => (
                <li key={task.id}>
                  <Link href={`/l/${task.list.id}?task=${task.id}`} className="flex min-h-11 items-center gap-2.5 px-3 text-sm hover:bg-muted/50">
                    <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: task.status.color }} title={task.status.name} />
                    <span className="min-w-0 flex-1 truncate">{task.title}</span>
                    <span className="hidden max-w-48 truncate text-xs text-muted-foreground sm:block">
                      {task.list.space.name} / {task.list.name}
                    </span>
                    <PriorityFlag priority={task.priority} />
                    <DueDate due={task.due_date} />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
