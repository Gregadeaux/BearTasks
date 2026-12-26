"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { StatusRow, TagRow, Task } from "@/types/pm";
import { createClient } from "@/lib/supabase/client";
import { listStatuses } from "@/services/structure.service";
import { getTask, listTags, listTasks } from "@/services/tasks.service";
import { TaskDialog } from "./task-dialog";
import { useListTasks } from "./use-list-tasks";

interface Props {
  taskId: string | null;
  onOpen: (taskId: string) => void;
  onClose: () => void;
}

interface Loaded {
  listId: string;
  statuses: StatusRow[];
  tasks: Task[];
  tags: TagRow[];
}

/** Opens any task on top of a page that isn't its list. */
export function TaskPeek({ taskId, onOpen, onClose }: Props) {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });

  useEffect(() => {
    if (!taskId) return;
    let stale = false;
    (async () => {
      const db = createClient();
      try {
        const task = await getTask(db, taskId);
        if (!task || task.archived_at) throw new Error("That task was archived or deleted");
        const [statuses, tasks, tags] = await Promise.all([
          listStatuses(db, task.space_id),
          listTasks(db, task.list_id),
          listTags(db),
        ]);
        if (!stale) setLoaded({ listId: task.list_id, statuses, tasks, tags });
      } catch (e) {
        if (stale) return;
        toast.error((e as Error).message);
        close.current();
      }
    })();
    return () => {
      stale = true;
    };
  }, [taskId]);

  // keyed by list: useListTasks takes its first tasks from props, then keeps itself live
  return loaded && <Peek key={loaded.listId} {...loaded} taskId={taskId} onOpen={onOpen} onClose={onClose} />;
}

function Peek({ listId, statuses, tasks, tags, ...dialog }: Loaded & Props) {
  const list = useListTasks(listId, statuses, tasks, false);
  return <TaskDialog {...dialog} list={list} statuses={statuses} allTags={tags} />;
}
