"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { SendHorizontal } from "lucide-react";
import type { Person } from "@/types/pm";
import { activeMentionQuery, serializeMentions } from "@/lib/mentions";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface Props {
  team: Person[];
  /** resolves true once posted — the draft is only cleared then */
  onSubmit: (body: string) => Promise<boolean>;
}

/** Comment box with @-mention autocomplete. */
export function MentionComposer({ team, onSubmit }: Props) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [value, setValue] = useState("");
  const [caret, setCaret] = useState(0);
  const [highlight, setHighlight] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);

  const active = dismissed ? null : activeMentionQuery(value, caret);
  const suggestions = active
    ? team.filter((p) => p.display_name.toLowerCase().includes(active.query.toLowerCase())).slice(0, 6)
    : [];

  const pick = (person: Person) => {
    if (!active) return;
    const insert = `@${person.display_name} `;
    const next = active.start + insert.length;
    // place the caret before the next keystroke arrives, or it lands mid-text
    flushSync(() => {
      setValue(value.slice(0, active.start) + insert + value.slice(caret));
      setCaret(next);
      setPicked((p) => ({ ...p, [person.display_name]: person.id }));
    });
    ref.current?.setSelectionRange(next, next);
  };

  const submit = async () => {
    const body = serializeMentions(value.trim(), picked);
    if (!body || pending) return;
    setPending(true);
    if (await onSubmit(body)) {
      setValue("");
      setCaret(0);
      setPicked({});
    }
    setPending(false);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (suggestions.length) {
      const step = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
      if (step) setHighlight((h) => (h + step + suggestions.length) % suggestions.length);
      else if (e.key === "Enter" || e.key === "Tab") pick(suggestions[highlight] ?? suggestions[0]);
      else if (e.key === "Escape") {
        setDismissed(true);
        e.stopPropagation(); // don't close the task too
      } else return;
      e.preventDefault();
    } else if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div className="relative flex items-end gap-2">
      {suggestions.length > 0 && (
        <ul className="absolute bottom-full left-0 z-20 mb-1 w-64 rounded-md border bg-popover p-1 shadow-md">
          {suggestions.map((p, i) => (
            <li key={p.id}>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault(); // keep the textarea focused
                  pick(p);
                }}
                className={cn("w-full truncate rounded-sm px-2 py-1.5 text-left text-sm hover:bg-accent", i === highlight && "bg-accent")}
              >
                {p.display_name}
              </button>
            </li>
          ))}
        </ul>
      )}
      <Textarea
        ref={ref}
        rows={2}
        maxLength={3500}
        aria-label="Comment"
        placeholder="Comment. @ to mention someone"
        className="min-h-9 resize-none"
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setCaret(e.target.selectionStart);
          setHighlight(0);
          setDismissed(false);
        }}
        onKeyDown={onKeyDown}
        onSelect={(e) => setCaret(e.currentTarget.selectionStart)}
      />
      <Button size="icon" aria-label="Send" disabled={pending || !value.trim()} onClick={submit}>
        <SendHorizontal />
      </Button>
    </div>
  );
}
