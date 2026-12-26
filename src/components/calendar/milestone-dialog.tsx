"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import type { Milestone, SpaceTree } from "@/types/pm";
import { deleteMilestoneAction, saveMilestoneAction } from "@/app/actions/milestones";
import { unwrap, type Result } from "@/lib/result";
import { useCan } from "@/components/auth/role-context";
import { ConfirmDelete } from "@/components/structure/confirm-delete";
import { DateField } from "@/components/tasks/date-field";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const TEAM = "team";

export interface MilestoneDraft {
  /** null = a new one */
  milestone: Milestone | null;
  date: string;
  spaceId: string | null;
}

interface Props {
  draft: MilestoneDraft | null;
  spaces: SpaceTree[];
  onClose: () => void;
  onSaved: () => void;
}

export function MilestoneDialog({ draft, ...props }: Props) {
  return (
    <Dialog open={draft !== null} onOpenChange={(open) => !open && props.onClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>{draft?.milestone ? "Milestone" : "New milestone"}</DialogTitle>
        </DialogHeader>
        {draft && <MilestoneForm draft={draft} {...props} />}
      </DialogContent>
    </Dialog>
  );
}

function MilestoneForm({ draft, spaces, onClose, onSaved }: Props & { draft: MilestoneDraft }) {
  const { milestone } = draft;
  const can = useCan();
  const [title, setTitle] = useState(milestone?.title ?? "");
  const [date, setDate] = useState<string | null>(draft.date);
  const [spaceId, setSpaceId] = useState(draft.spaceId);
  const [description, setDescription] = useState(milestone?.description ?? "");
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();
  const scopes = [{ value: TEAM, label: "Whole team" }, ...spaces.map((s) => ({ value: s.id, label: s.name }))];

  const run = (action: () => Promise<Result<void>>) =>
    startTransition(async () => {
      try {
        await unwrap(action());
        onSaved();
        onClose();
      } catch (e) {
        toast.error((e as Error).message);
      }
    });

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (title.trim() && date) run(() => saveMilestoneAction(milestone?.id ?? null, { title, date, space_id: spaceId, description }));
      }}
    >
      <Input autoFocus aria-label="Title" maxLength={120} placeholder="e.g. Kickoff" value={title} onChange={(e) => setTitle(e.target.value)} />
      <div className="flex flex-wrap items-center gap-2">
        <DateField label="Date" value={date} onChange={setDate} />
        <Select value={spaceId ?? TEAM} items={scopes} onValueChange={(v) => setSpaceId(!v || v === TEAM ? null : v)}>
          <SelectTrigger size="sm" aria-label="For" className="min-w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {scopes.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Textarea aria-label="Notes" placeholder="Notes" maxLength={2000} value={description} onChange={(e) => setDescription(e.target.value)} />
      <div className="flex gap-2">
        <Button type="submit" className="flex-1" disabled={pending || !title.trim() || !date}>
          {milestone ? "Save" : "Add milestone"}
        </Button>
        {milestone && can.destroy && (
          <Button variant="destructive" disabled={pending} onClick={() => setConfirming(true)}>
            Delete
          </Button>
        )}
      </div>
      {milestone && (
        <ConfirmDelete
          name={confirming ? milestone.title : null}
          description="Tasks are not affected."
          onConfirm={() => run(() => deleteMilestoneAction(milestone.id))}
          onClose={() => setConfirming(false)}
        />
      )}
    </form>
  );
}
