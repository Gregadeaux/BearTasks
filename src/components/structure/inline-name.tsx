"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";

interface Props {
  value: string;
  label: string;
  maxLength?: number;
  onSave: (name: string) => void;
}

/** Text input that saves on Enter or blur, and reverts on Escape or empty. */
export function InlineName({ value, label, maxLength = 80, onSave }: Props) {
  const [draft, setDraft] = useState<string | null>(null);

  const commit = () => {
    const name = draft?.trim();
    if (name && name !== value) onSave(name);
    setDraft(null);
  };

  return (
    <Input
      aria-label={label}
      maxLength={maxLength}
      value={draft ?? value}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
        if (e.key === "Escape") setDraft(null);
      }}
    />
  );
}
