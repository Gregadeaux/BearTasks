"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { SpaceRow } from "@/types/pm";
import { removeAction, renameAction, setArchivedAction, setSpaceColorAction } from "@/app/actions/structure";
import { useCan } from "@/components/auth/role-context";
import { Button } from "@/components/ui/button";
import { ColorPicker } from "./colors";
import { ConfirmDelete } from "./confirm-delete";
import { InlineName } from "./inline-name";
import { useStructureAction } from "./use-structure-action";

export function SpaceSettings({ space }: { space: SpaceRow }) {
  const router = useRouter();
  const can = useCan();
  const { run, pending } = useStructureAction();
  const [confirming, setConfirming] = useState(false);
  const archived = space.archived_at !== null;

  return (
    <section className="space-y-3">
      <h2 className="text-sm font-semibold">Space</h2>
      <div className="flex items-center gap-1.5">
        <ColorPicker
          label="Space color"
          value={space.color}
          onChange={(color) => run(() => setSpaceColorAction(space.id, color))}
        />
        <InlineName
          label="Space name"
          value={space.name}
          onSave={(name) => run(() => renameAction("pm_spaces", space.id, name))}
        />
      </div>
      {can.destroy && (
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={pending}
            onClick={() => run(() => setArchivedAction("pm_spaces", space.id, !archived))}
          >
            {archived ? "Restore space" : "Archive space"}
          </Button>
          <Button variant="destructive" size="sm" disabled={pending} onClick={() => setConfirming(true)}>
            Delete space
          </Button>
        </div>
      )}
      <ConfirmDelete
        name={confirming ? space.name : null}
        description="Only empty spaces can be deleted. Archive it instead to keep its lists and tasks."
        onConfirm={() => run(() => removeAction("pm_spaces", space.id), () => router.push("/"))}
        onClose={() => setConfirming(false)}
      />
    </section>
  );
}
