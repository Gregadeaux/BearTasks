"use client";

import { useRef, useState } from "react";
import { Plus } from "lucide-react";

interface Props {
  label: string;
  placeholder?: string;
  onAdd: (title: string) => Promise<boolean>;
}

/** Type, Enter, repeat. The text comes back if the save fails. */
export function QuickAdd({ label, placeholder = "Add task", onAdd }: Props) {
  const [title, setTitle] = useState("");
  const input = useRef<HTMLInputElement>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = title.trim();
    if (!value) return;
    setTitle("");
    input.current?.focus();
    if (!(await onAdd(value))) setTitle((now) => now || value);
  };

  return (
    <form onSubmit={submit} className="flex items-center gap-2 px-3">
      <Plus className="size-4 shrink-0 text-muted-foreground" />
      <input
        ref={input}
        aria-label={label}
        placeholder={placeholder}
        maxLength={200}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="h-10 w-full bg-transparent text-base outline-none placeholder:text-muted-foreground md:text-sm"
      />
    </form>
  );
}
