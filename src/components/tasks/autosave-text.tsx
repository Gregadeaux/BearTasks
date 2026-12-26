"use client";

import { useEffect, useRef, useState } from "react";
import { Textarea } from "@/components/ui/textarea";

interface Props {
  label: string;
  value: string;
  onSave: (value: string) => void;
  /** revert instead of saving when emptied; Enter saves rather than adding a line */
  required?: boolean;
  maxLength?: number;
  placeholder?: string;
  className?: string;
}

/** Saves on blur, and when the dialog closes with an edit still in progress. */
export function AutosaveText({ label, value, onSave, required, ...rest }: Props) {
  // null = not editing, so live updates from teammates show through
  const [draft, setDraft] = useState<string | null>(null);

  const commit = () => {
    const next = draft?.trim();
    if (next !== undefined && next !== value && (next || !required)) onSave(next);
    setDraft(null);
  };

  const pending = useRef<(() => void) | null>(null);
  useEffect(() => {
    pending.current = draft === null ? null : commit;
  });
  useEffect(() => () => pending.current?.(), []);

  return (
    <Textarea
      aria-label={label}
      rows={1}
      value={draft ?? value}
      onChange={(e) => setDraft(required ? e.target.value.replace(/\n/g, " ") : e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (required && e.key === "Enter") {
          e.preventDefault();
          e.currentTarget.blur();
        }
      }}
      {...rest}
    />
  );
}
