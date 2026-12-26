"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createFolderAction, createListAction, createSpaceAction } from "@/app/actions/structure";
import { unwrap } from "@/lib/result";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ColorSwatches } from "./colors";

export type NewItem =
  | { kind: "space" }
  | { kind: "folder"; spaceId: string }
  | { kind: "list"; spaceId: string; folderId: string | null };

const PLACEHOLDER = { space: "e.g. Mechanical", folder: "e.g. 2027 Season", list: "e.g. Intake" };

export function NewItemDialog({ item, onClose }: { item: NewItem | null; onClose: () => void }) {
  return (
    <Dialog open={item !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>New {item?.kind}</DialogTitle>
        </DialogHeader>
        {item && <NewItemForm item={item} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  );
}

function NewItemForm({ item, onClose }: { item: NewItem; onClose: () => void }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [color, setColor] = useState("#6366f1");
  const [pending, startTransition] = useTransition();

  const create = () =>
    startTransition(async () => {
      try {
        if (item.kind === "space") router.push(`/s/${await unwrap(createSpaceAction(name, color))}`);
        else if (item.kind === "folder") await unwrap(createFolderAction(item.spaceId, name));
        else router.push(`/l/${await unwrap(createListAction(item.spaceId, item.folderId, name))}`);
        onClose();
      } catch (e) {
        toast.error((e as Error).message);
      }
    });

  return (
    <form action={create} className="space-y-4">
      <Input
        autoFocus
        aria-label="Name"
        maxLength={80}
        placeholder={PLACEHOLDER[item.kind]}
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      {item.kind === "space" && <ColorSwatches value={color} onChange={setColor} />}
      <Button type="submit" className="w-full" disabled={pending || !name.trim()}>
        {pending ? "Creating…" : `Create ${item.kind}`}
      </Button>
    </form>
  );
}
