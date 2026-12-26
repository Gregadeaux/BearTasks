"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { format, parseISO } from "date-fns";
import { ChevronLeft, ChevronRight, Flag, Plus } from "lucide-react";
import type { Milestone, SpaceTree } from "@/types/pm";
import { MONTH, monthWeeks, shiftMonth, span } from "@/lib/calendar";
import { useMediaQuery } from "@/lib/use-media-query";
import { useToday } from "@/lib/use-today";
import { useTeam } from "@/components/auth/team-context";
import { TaskPeek } from "@/components/tasks/task-peek";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MilestoneDialog, type MilestoneDraft } from "./milestone-dialog";
import { MilestoneStrip } from "./milestone-strip";
import { MonthGrid } from "./month-grid";
import { NewTaskDialog } from "./new-task-dialog";
import { PhoneMonth } from "./phone-month";
import { UndatedTasks } from "./undated-tasks";
import { useCalendarTasks, useMilestones } from "./use-calendar";

interface Props {
  spaces: SpaceTree[];
  initialMilestones: Milestone[];
}

const ALL = "all";

/** Waits for the browser: which month is "now" depends on the viewer's clock. */
export function CalendarView(props: Props) {
  const today = useToday();
  return today && <CalendarMonth {...props} today={today} />;
}

function CalendarMonth({ spaces, initialMilestones, today }: Props & { today: string }) {
  const params = useSearchParams();
  const { userId, team } = useTeam();
  const wide = useMediaQuery("(min-width: 1024px)");
  const [person, setPerson] = useState(ALL);
  const [selected, setSelected] = useState<string | null>(null);
  const [newTaskDay, setNewTaskDay] = useState<string | null>(null);
  const [draft, setDraft] = useState<MilestoneDraft | null>(null);

  const asked = params.get("month");
  const month = asked && MONTH.test(asked) ? asked : today.slice(0, 7);
  const spaceId = spaces.find((s) => s.id === params.get("space"))?.id ?? null;
  const weeks = monthWeeks(month);
  const { tasks, refetch, reschedule } = useCalendarTasks(weeks[0][0], weeks[weeks.length - 1][6]);
  const { milestones, refetch: refetchMilestones } = useMilestones(initialMilestones);

  const visible = (tasks ?? []).filter(
    (t) => (!spaceId || t.space_id === spaceId) && (person === ALL || t.assigneeIds.includes(person)),
  );
  const shownMilestones = milestones.filter((m) => !spaceId || !m.space_id || m.space_id === spaceId);
  // the day a phone lists, and the default for new things
  const day = selected?.startsWith(month) ? selected : today.startsWith(month) ? today : `${month}-01`;

  /** View state lives in the URL (shareable, back button works) without a server round trip. */
  const setParam = (key: string, value: string | null, replace = false) => {
    const next = new URLSearchParams(window.location.search);
    if (value) next.set(key, value);
    else next.delete(key);
    const url = next.size ? `?${next}` : window.location.pathname;
    if (replace) window.history.replaceState(null, "", url);
    else window.history.pushState(null, "", url);
  };
  const goTo = (date: string) => {
    setSelected(date);
    setParam("month", date.slice(0, 7) === today.slice(0, 7) ? null : date.slice(0, 7), true);
  };

  const spaceItems = [{ value: ALL, label: "All spaces" }, ...spaces.map((s) => ({ value: s.id, label: s.name }))];
  const people = [
    { value: ALL, label: "Everyone" },
    { value: userId, label: "Me" },
    ...team.filter((p) => p.id !== userId).map((p) => ({ value: p.id, label: p.display_name })),
  ];
  const grid = {
    weeks,
    month,
    today,
    tasks: visible,
    milestones: shownMilestones,
    onOpenTask: (id: string) => setParam("task", id),
    onOpenMilestone: (m: Milestone) => setDraft({ milestone: m, date: m.date, spaceId: m.space_id }),
    onPickDay: setNewTaskDay,
  };

  return (
    <main className="flex flex-col gap-4 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" aria-label="Previous month" onClick={() => goTo(`${shiftMonth(month, -1)}-01`)}>
            <ChevronLeft />
          </Button>
          <h2 className="min-w-34 text-center font-semibold" aria-live="polite">
            {format(parseISO(`${month}-01`), "MMMM yyyy")}
          </h2>
          <Button variant="ghost" size="icon" aria-label="Next month" onClick={() => goTo(`${shiftMonth(month, 1)}-01`)}>
            <ChevronRight />
          </Button>
        </div>
        <Button variant="outline" onClick={() => goTo(today)}>
          Today
        </Button>
        <div className="flex-1" />
        <Picker label="Space" value={spaceId ?? ALL} items={spaceItems} onChange={(v) => setParam("space", v === ALL ? null : v, true)} />
        <Picker label="Assigned to" value={person} items={people} onChange={setPerson} />
        <Button variant="outline" onClick={() => setDraft({ milestone: null, date: day, spaceId })}>
          <Flag /> Milestone
        </Button>
        <Button onClick={() => setNewTaskDay(day)}>
          <Plus /> Task
        </Button>
      </div>

      <MilestoneStrip milestones={shownMilestones} onSelect={(m) => goTo(m.date)} />

      {wide ? <MonthGrid {...grid} onReschedule={reschedule} /> : <PhoneMonth {...grid} day={day} onSelectDay={setSelected} />}

      <UndatedTasks tasks={visible.filter((t) => !span(t))} onOpen={grid.onOpenTask} onSchedule={(id, due) => reschedule(id, { due_date: due })} />

      <NewTaskDialog
        day={newTaskDay}
        spaces={spaceId ? spaces.filter((s) => s.id === spaceId) : spaces}
        onClose={() => setNewTaskDay(null)}
        onCreated={refetch}
      />
      <MilestoneDialog draft={draft} spaces={spaces} onClose={() => setDraft(null)} onSaved={refetchMilestones} />
      <TaskPeek
        taskId={params.get("task")}
        onOpen={(id) => setParam("task", id)}
        onClose={() => {
          setParam("task", null);
          refetch();
        }}
      />
    </main>
  );
}

function Picker({ label, value, items, onChange }: { label: string; value: string; items: { value: string; label: string }[]; onChange: (value: string) => void }) {
  return (
    <Select value={value} items={items} onValueChange={(v) => onChange(v ?? ALL)}>
      <SelectTrigger aria-label={label} className="w-36">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((i) => (
          <SelectItem key={i.value} value={i.value}>
            {i.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
