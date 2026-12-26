"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import type { SpaceTree } from "@/types/pm";
import { createTaskAction } from "@/app/actions/tasks";
import { formatDay } from "@/lib/dates";
import { unwrap } from "@/lib/result";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Props {
  /** due date for the new task; null keeps the dialog closed */
  day: string | null;
  /** spaces to offer lists from */
  spaces: SpaceTree[];
  onClose: () => void;
  onCreated: () => void;
}

export function NewTaskDialog({ day, ...props }: Props) {
  // remembered between tasks, since they tend to go in the same list
  const [listId, setListId] = useState<string | null>(null);
  return (
    <Dialog open={day !== null} onOpenChange={(open) => !open && props.onClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>New task{day && `, due ${formatDay(day)}`}</DialogTitle>
        </DialogHeader>
        {day && <NewTaskForm day={day} listId={listId} onListId={setListId} {...props} />}
      </DialogContent>
    </Dialog>
  );
}

function NewTaskForm({ day, spaces, listId, onListId, onClose, onCreated }: Props & { day: string; listId: string | null; onListId: (id: string | null) => void }) {
  const [title, setTitle] = useState("");
  const [pending, startTransition] = useTransition();
  const lists = spaces.flatMap((s) => s.lists.map((l) => ({ value: l.id, label: `${s.name} / ${l.name}` })));
  const chosen = lists.find((l) => l.value === listId)?.value ?? lists[0]?.value;

  if (!chosen) return <p className="text-sm text-muted-foreground">Create a list first. Tasks live in lists.</p>;

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!title.trim()) return;
        startTransition(async () => {
          try {
            await unwrap(createTaskAction({ listId: chosen, title, dueDate: day }));
            onCreated();
            onClose();
          } catch (e) {
            toast.error((e as Error).message);
          }
        });
      }}
    >
      <Input autoFocus aria-label="Title" maxLength={200} placeholder="What needs doing?" value={title} onChange={(e) => setTitle(e.target.value)} />
      <Select value={chosen} items={lists} onValueChange={onListId}>
        <SelectTrigger aria-label="List" className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {lists.map((l) => (
            <SelectItem key={l.value} value={l.value}>
              {l.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button type="submit" className="w-full" disabled={pending || !title.trim()}>
        {pending ? "Adding…" : "Add task"}
      </Button>
    </form>
  );
}
