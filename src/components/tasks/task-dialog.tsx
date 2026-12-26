"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";
import type { StatusRow, TagRow } from "@/types/pm";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { TaskDetail } from "./task-detail";
import type { ListTasks } from "./use-list-tasks";

export interface TaskDialogProps {
  taskId: string | null;
  list: ListTasks;
  statuses: StatusRow[];
  allTags: TagRow[];
  onOpen: (taskId: string) => void;
  onClose: () => void;
}

/** The open task, driven by ?task= so it can be linked to. */
export function TaskDialog(props: TaskDialogProps) {
  const { taskId, list, onClose } = props;
  const task = list.tasks.find((t) => t.id === taskId) ?? null;

  // someone else deleted, moved or archived the task while it was open
  const seen = useRef<string | null>(null);
  useEffect(() => {
    if (task) seen.current = task.id;
    else if (taskId && seen.current === taskId) {
      seen.current = null;
      toast("That task is no longer in this list");
      onClose();
    }
  }, [task, taskId, onClose]);

  return (
    <Dialog open={task !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="flex h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden p-0 sm:h-auto sm:max-h-[90dvh] sm:max-w-4xl">
        <DialogTitle className="sr-only">{task?.title ?? "Task"}</DialogTitle>
        {task && <TaskDetail key={task.id} {...props} task={task} />}
      </DialogContent>
    </Dialog>
  );
}
