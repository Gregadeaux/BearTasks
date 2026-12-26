"use client";

import { useId, useState } from "react";
import { X } from "lucide-react";
import type { TagRow, Task } from "@/types/pm";
import { addTagAction, removeTagAction } from "@/app/actions/tasks";
import { Input } from "@/components/ui/input";
import type { ListTasks } from "./use-list-tasks";

/** Type a tag and press Enter; existing tags are suggested. */
export function TagField({ task, list, allTags }: { task: Task; list: ListTasks; allTags: TagRow[] }) {
  const [draft, setDraft] = useState("");
  const suggestions = useId();

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = draft.trim();
    if (!name) return;
    setDraft("");
    await list.run(() => addTagAction(task.id, name));
  };

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {task.tags.map((tag) => (
        <span key={tag.id} className="flex items-center gap-1 rounded-full bg-muted py-0.5 pr-1 pl-2.5 text-xs">
          {tag.name}
          <button
            type="button"
            aria-label={`Remove tag ${tag.name}`}
            onClick={() => list.run(() => removeTagAction(task.id, tag.id))}
            className="rounded-full p-0.5 hover:bg-background"
          >
            <X className="size-3" />
          </button>
        </span>
      ))}
      <form onSubmit={add}>
        <Input
          aria-label="Add tag"
          placeholder="Add tag"
          maxLength={40}
          list={suggestions}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          className="h-7 w-28"
        />
      </form>
      <datalist id={suggestions}>
        {allTags.filter((t) => !task.tags.some((x) => x.id === t.id)).map((t) => (
          <option key={t.id} value={t.name} />
        ))}
      </datalist>
    </div>
  );
}
