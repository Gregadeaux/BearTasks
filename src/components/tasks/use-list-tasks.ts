"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { StatusRow, Task } from "@/types/pm";
import { createTaskAction, updateTaskAction } from "@/app/actions/tasks";
import { createClient } from "@/lib/supabase/client";
import { unwrap, type Result } from "@/lib/result";
import { endPosition } from "@/lib/tasks";
import { useLiveTable } from "@/lib/use-live-table";
import { listTasks, type TaskPatch } from "@/services/tasks.service";

/** Everything the list, board and task views do to a list's tasks. */
export interface ListTasks {
  tasks: Task[];
  update: (id: string, patch: TaskPatch) => void;
  /** resolves false (after a toast) when it failed */
  create: (input: { title: string; statusId?: string; parentId?: string }) => Promise<boolean>;
  /** run any other task action, then refetch */
  run: (action: () => Promise<Result<unknown>>) => Promise<boolean>;
  refetch: () => Promise<void>;
}

export function useListTasks(listId: string, statuses: StatusRow[], initial: Task[], archived: boolean): ListTasks {
  const [tasks, setTasks] = useState(initial);
  // saves in flight: a refetch that started before they land would undo them on screen
  const saving = useRef(0);
  const latest = useRef(0);

  const refetch = useCallback(async () => {
    const request = ++latest.current;
    try {
      const next = await listTasks(createClient(), listId, archived);
      if (request === latest.current && saving.current === 0) setTasks(next);
    } catch (e) {
      console.error(e);
    }
  }, [listId, archived]);

  const first = useRef(true);
  useEffect(() => {
    // the server already sent the live tasks; only the archive needs fetching
    if (first.current && !archived) {
      first.current = false;
      return;
    }
    first.current = false;
    refetch();
  }, [refetch, archived]);

  useLiveTable({ table: "pm_tasks", channel: "list", onChange: refetch });

  const run = async (action: () => Promise<Result<unknown>>) => {
    saving.current += 1;
    let ok = true;
    try {
      await unwrap(action());
    } catch (e) {
      ok = false;
      toast.error((e as Error).message);
    } finally {
      saving.current -= 1;
    }
    await refetch(); // on failure this also rolls the optimistic change back
    return ok;
  };

  const update = (id: string, patch: TaskPatch) => {
    const done = statuses.find((s) => s.id === patch.status_id)?.category === "done";
    setTasks((all) =>
      all.map((t) =>
        t.id === id
          ? {
              ...t,
              ...patch,
              ...(patch.status_id ? { completed_at: done ? new Date().toISOString() : null } : {}),
            }
          : t,
      ),
    );
    void run(() => updateTaskAction(id, patch));
  };

  const create: ListTasks["create"] = ({ title, statusId, parentId }) => {
    const siblings = tasks.filter((t) => t.parent_id === (parentId ?? null));
    return run(() => createTaskAction({ listId, title, statusId, parentId, position: endPosition(siblings) }));
  };

  return { tasks, update, create, run, refetch };
}
