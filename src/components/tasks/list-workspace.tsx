"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Archive, Columns3, Rows3, Search } from "lucide-react";
import type { StatusRow, TagRow, Task } from "@/types/pm";
import { filterTasks, type TaskFilters } from "@/lib/tasks";
import { useTeam } from "@/components/auth/team-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BoardView } from "./board-view";
import { ListView } from "./list-view";
import { TaskDialog } from "./task-dialog";
import { useListTasks } from "./use-list-tasks";

interface Props {
  listId: string;
  statuses: StatusRow[];
  initialTasks: Task[];
  allTags: TagRow[];
}

const EVERYONE = "all";

export function ListWorkspace({ listId, statuses, initialTasks, allTags }: Props) {
  const params = useSearchParams();
  const { userId, team } = useTeam();
  const [filters, setFilters] = useState<TaskFilters>({ query: "", assigneeId: null });
  const archived = params.get("archived") === "1";
  const board = params.get("view") === "board" && !archived;
  const list = useListTasks(listId, statuses, initialTasks, archived);
  const visible = filterTasks(list.tasks, filters);

  /** View state lives in the URL (shareable, back button works) without a server round trip. */
  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    window.history.pushState(null, "", next.size ? `?${next}` : window.location.pathname);
  };
  const openTask = (id: string) => setParam("task", id);

  const people = [
    { value: EVERYONE, label: "Everyone" },
    { value: userId, label: "Me" },
    ...team.filter((p) => p.id !== userId).map((p) => ({ value: p.id, label: p.display_name })),
  ];

  const view = { statuses, tasks: visible, allTasks: list.tasks, list, onOpen: openTask };

  return (
    <main className="flex min-h-0 flex-1 flex-col gap-4 p-4">
      <div className="flex flex-wrap items-center gap-2">
        {!archived && (
          <Tabs value={board ? "board" : "list"} onValueChange={(v) => setParam("view", v === "board" ? "board" : null)}>
            <TabsList>
              <TabsTrigger value="list">
                <Rows3 /> List
              </TabsTrigger>
              <TabsTrigger value="board">
                <Columns3 /> Board
              </TabsTrigger>
            </TabsList>
          </Tabs>
        )}
        <div className="relative min-w-40 flex-1 sm:max-w-64">
          <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            aria-label="Search tasks"
            placeholder="Search"
            className="pl-8"
            value={filters.query}
            onChange={(e) => setFilters((f) => ({ ...f, query: e.target.value }))}
          />
        </div>
        <Select
          value={filters.assigneeId ?? EVERYONE}
          items={people}
          onValueChange={(v) => setFilters((f) => ({ ...f, assigneeId: v === EVERYONE ? null : v }))}
        >
          <SelectTrigger aria-label="Assigned to" className="w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {people.map((p) => (
              <SelectItem key={p.value} value={p.value}>
                {p.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          variant={archived ? "secondary" : "ghost"}
          size="sm"
          aria-pressed={archived}
          onClick={() => setParam("archived", archived ? null : "1")}
        >
          <Archive /> Archived
        </Button>
      </div>

      {board ? <BoardView {...view} /> : <ListView {...view} archived={archived} />}

      <TaskDialog
        taskId={params.get("task")}
        list={list}
        statuses={statuses}
        allTags={allTags}
        onOpen={openTask}
        onClose={() => setParam("task", null)}
      />
    </main>
  );
}
