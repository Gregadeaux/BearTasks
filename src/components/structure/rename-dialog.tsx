"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

interface Props {
  name: string | null;
  onSave: (name: string) => void;
  onClose: () => void;
}

export function RenameDialog({ name, onSave, onClose }: Props) {
  return (
    <Dialog open={name !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Rename</DialogTitle>
        </DialogHeader>
        {name !== null && <RenameForm name={name} onSave={onSave} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  );
}

function RenameForm({ name, onSave, onClose }: Props & { name: string }) {
  const [draft, setDraft] = useState(name);
  return (
    <form
      className="flex gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (draft.trim() !== name) onSave(draft.trim());
        onClose();
      }}
    >
      <Input autoFocus aria-label="Name" maxLength={80} value={draft} onChange={(e) => setDraft(e.target.value)} />
      <Button type="submit" disabled={!draft.trim()}>
        Save
      </Button>
    </form>
  );
}
