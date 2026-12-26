"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { STATUS_CATEGORIES, type StatusCategory, type StatusRow } from "@/types/pm";
import {
  createStatusAction,
  deleteStatusAction,
  swapStatusesAction,
  updateStatusAction,
} from "@/app/actions/structure";
import { useCan } from "@/components/auth/role-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ColorPicker } from "./colors";
import { InlineName } from "./inline-name";
import { useStructureAction } from "./use-structure-action";

const categoryLabel = (c: StatusCategory) => STATUS_CATEGORIES.find((x) => x.value === c)!.label;

/** The space's workflow. Order here is the order of board columns and list groups. */
export function StatusEditor({ spaceId, statuses }: { spaceId: string; statuses: StatusRow[] }) {
  const can = useCan();
  const { run, pending } = useStructureAction();
  const [name, setName] = useState("");
  const [category, setCategory] = useState<StatusCategory>("in_progress");

  const add = () =>
    run(() => createStatusAction(spaceId, { name, color: "#8b5cf6", category }), () => setName(""));

  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-sm font-semibold">Statuses</h2>
        <p className="text-sm text-muted-foreground">New tasks start in the first one.</p>
      </div>
      <ul className="divide-y rounded-lg border">
        {statuses.map((status, i) => (
          <li key={status.id} className="flex items-center gap-1.5 px-2 py-1.5">
            <ColorPicker
              label={`Color of ${status.name}`}
              value={status.color}
              onChange={(color) => run(() => updateStatusAction(status.id, { color }))}
            />
            <InlineName
              label="Status name"
              maxLength={40}
              value={status.name}
              onSave={(next) => run(() => updateStatusAction(status.id, { name: next }))}
            />
            <span className="hidden w-24 shrink-0 text-xs text-muted-foreground sm:block">
              {categoryLabel(status.category)}
            </span>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Move ${status.name} up`}
              disabled={pending || i === 0}
              onClick={() => run(() => swapStatusesAction(status, statuses[i - 1]))}
            >
              <ArrowUp />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Move ${status.name} down`}
              disabled={pending || i === statuses.length - 1}
              onClick={() => run(() => swapStatusesAction(status, statuses[i + 1]))}
            >
              <ArrowDown />
            </Button>
            {can.destroy && (
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Delete ${status.name}`}
                disabled={pending || statuses.length === 1}
                onClick={() => run(() => deleteStatusAction(spaceId, status.id))}
              >
                <Trash2 />
              </Button>
            )}
          </li>
        ))}
      </ul>
      <form action={add} className="flex gap-2">
        <Input
          aria-label="New status name"
          placeholder="New status"
          maxLength={40}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Select value={category} items={STATUS_CATEGORIES} onValueChange={(v) => v && setCategory(v as StatusCategory)}>
          <SelectTrigger aria-label="Counts as" className="w-36 shrink-0">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUS_CATEGORIES.map((c) => (
              <SelectItem key={c.value} value={c.value}>
                {c.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button type="submit" variant="outline" disabled={pending || !name.trim()}>
          <Plus /> Add
        </Button>
      </form>
    </section>
  );
}
