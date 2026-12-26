"use client";

import Link from "next/link";
import type { SpaceRow } from "@/types/pm";
import { setArchivedAction } from "@/app/actions/structure";
import { useCan } from "@/components/auth/role-context";
import { Button } from "@/components/ui/button";
import { useStructureAction } from "./use-structure-action";

export function ArchivedSpaces({ spaces }: { spaces: SpaceRow[] }) {
  const can = useCan();
  const { run, pending } = useStructureAction();
  if (!spaces.length) return <p className="text-sm text-muted-foreground">No archived spaces.</p>;
  return (
    <ul className="divide-y rounded-lg border">
      {spaces.map((space) => (
        <li key={space.id} className="flex items-center gap-2 px-3 py-2">
          <Link href={`/s/${space.id}`} className="min-w-0 flex-1 truncate text-sm hover:underline">
            {space.name}
          </Link>
          {can.destroy && (
            <Button
              variant="outline"
              size="sm"
              disabled={pending}
              onClick={() => run(() => setArchivedAction("pm_spaces", space.id, false))}
            >
              Restore
            </Button>
          )}
        </li>
      ))}
    </ul>
  );
}
