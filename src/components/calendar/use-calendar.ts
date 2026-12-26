"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { CalendarTask, Milestone } from "@/types/pm";
import { updateTaskAction } from "@/app/actions/tasks";
import { createClient } from "@/lib/supabase/client";
import { unwrap } from "@/lib/result";
import { useLiveTable } from "@/lib/use-live-table";
import { listMilestones } from "@/services/milestones.service";
import { listCalendarTasks } from "@/services/tasks.service";

export type DatePatch = Partial<Pick<CalendarTask, "start_date" | "due_date">>;

/** Tasks for the days on screen (null until the first load), kept live. */
export function useCalendarTasks(first: string, last: string) {
  const [tasks, setTasks] = useState<CalendarTask[] | null>(null);
  // saves in flight: a refetch that started before they land would undo them on screen
  const saving = useRef(0);
  const latest = useRef(0);

  const refetch = useCallback(() => {
    const request = ++latest.current;
    return listCalendarTasks(createClient(), first, last).then(
      (next) => {
        if (request === latest.current && saving.current === 0) setTasks(next);
      },
      (e) => {
        console.error(e);
        if (request === latest.current) toast.error("Could not load the calendar", { id: "calendar-load" });
      },
    );
  }, [first, last]);

  useEffect(() => {
    refetch();
  }, [refetch]);
  useLiveTable({ table: "pm_tasks", channel: "calendar", onChange: refetch });

  const reschedule = async (id: string, patch: DatePatch) => {
    setTasks((all) => all?.map((t) => (t.id === id ? { ...t, ...patch } : t)) ?? null);
    saving.current += 1;
    try {
      await unwrap(updateTaskAction(id, patch));
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      saving.current -= 1;
    }
    await refetch(); // on failure this also rolls the move back
  };

  return { tasks, refetch, reschedule };
}

export function useMilestones(initial: Milestone[]) {
  const [milestones, setMilestones] = useState(initial);
  const refetch = useCallback(async () => {
    try {
      setMilestones(await listMilestones(createClient()));
    } catch (e) {
      console.error(e);
    }
  }, []);
  useLiveTable({ table: "pm_milestones", channel: "calendar", onChange: refetch });
  return { milestones, refetch };
}
