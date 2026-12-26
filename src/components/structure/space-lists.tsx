"use client";

import Link from "next/link";
import { useState } from "react";
import { Folder, FolderPlus, List, MoreHorizontal, Plus } from "lucide-react";
import type { FolderRow, ListRow } from "@/types/pm";
import { moveListAction, removeAction, renameAction, setArchivedAction } from "@/app/actions/structure";
import { useCan } from "@/components/auth/role-context";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ConfirmDelete } from "./confirm-delete";
import { NewItemDialog, type NewItem } from "./new-item-dialog";
import { RenameDialog } from "./rename-dialog";
import { useStructureAction } from "./use-structure-action";

interface Props {
  spaceId: string;
  folders: FolderRow[];
  lists: ListRow[];
  counts: Record<string, number>;
}

type Target = { table: "pm_lists" | "pm_folders"; id: string; name: string };

/** A space's folders and lists, with everything you can do to them. */
export function SpaceLists({ spaceId, folders, lists, counts }: Props) {
  const can = useCan();
  const { run } = useStructureAction();
  const [newItem, setNewItem] = useState<NewItem | null>(null);
  const [renaming, setRenaming] = useState<Target | null>(null);
  const [deleting, setDeleting] = useState<Target | null>(null);
  const active = lists.filter((l) => !l.archived_at);
  const archived = lists.filter((l) => l.archived_at);

  const row = (list: ListRow) => {
    const target: Target = { table: "pm_lists", id: list.id, name: list.name };
    return (
      <li key={list.id} className="flex items-center gap-2 px-3 py-1.5">
        <List className="size-4 shrink-0 text-muted-foreground" />
        <Link href={`/l/${list.id}`} className="min-w-0 flex-1 truncate py-1 text-sm hover:underline">
          {list.name}
        </Link>
        <span className="text-xs tabular-nums text-muted-foreground">{counts[list.id] ?? 0} open</span>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`Actions for ${list.name}`} />}>
            <MoreHorizontal />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem onClick={() => setRenaming(target)}>Rename</DropdownMenuItem>
            {folders.length > 0 && (
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>Move to</DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  {list.folder_id && (
                    <DropdownMenuItem onClick={() => run(() => moveListAction(list.id, null))}>No folder</DropdownMenuItem>
                  )}
                  {folders
                    .filter((f) => f.id !== list.folder_id)
                    .map((f) => (
                      <DropdownMenuItem key={f.id} onClick={() => run(() => moveListAction(list.id, f.id))}>
                        {f.name}
                      </DropdownMenuItem>
                    ))}
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            )}
            {can.destroy && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => run(() => setArchivedAction("pm_lists", list.id, !list.archived_at))}>
                  {list.archived_at ? "Restore" : "Archive"}
                </DropdownMenuItem>
                <DropdownMenuItem variant="destructive" onClick={() => setDeleting(target)}>
                  Delete
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </li>
    );
  };

  const loose = active.filter((l) => !l.folder_id);

  return (
    <section className="space-y-3">
      <div className="flex items-center gap-2">
        <h2 className="flex-1 text-sm font-semibold">Lists</h2>
        <Button variant="outline" size="sm" onClick={() => setNewItem({ kind: "folder", spaceId })}>
          <FolderPlus /> Folder
        </Button>
        <Button size="sm" onClick={() => setNewItem({ kind: "list", spaceId, folderId: null })}>
          <Plus /> List
        </Button>
      </div>

      {active.length === 0 && folders.length === 0 && (
        <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
          No lists yet. Create one to start adding tasks.
        </p>
      )}
      {loose.length > 0 && <ul className="divide-y rounded-lg border">{loose.map(row)}</ul>}

      {folders.map((folder) => {
        const target: Target = { table: "pm_folders", id: folder.id, name: folder.name };
        const inside = active.filter((l) => l.folder_id === folder.id);
        return (
          <div key={folder.id} className="rounded-lg border">
            <div className="flex items-center gap-2 bg-muted/40 px-3 py-1">
              <Folder className="size-4 shrink-0 text-muted-foreground" />
              <h3 className="min-w-0 flex-1 truncate text-sm font-medium">{folder.name}</h3>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`New list in ${folder.name}`}
                onClick={() => setNewItem({ kind: "list", spaceId, folderId: folder.id })}
              >
                <Plus />
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`Actions for ${folder.name}`} />}>
                  <MoreHorizontal />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setRenaming(target)}>Rename</DropdownMenuItem>
                  {can.destroy && (
                    <DropdownMenuItem variant="destructive" onClick={() => setDeleting(target)}>
                      Delete
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            {inside.length > 0 && <ul className="divide-y border-t">{inside.map(row)}</ul>}
          </div>
        );
      })}

      {archived.length > 0 && (
        <details>
          <summary className="cursor-pointer text-sm text-muted-foreground">Archived lists ({archived.length})</summary>
          <ul className="mt-2 divide-y rounded-lg border opacity-70">{archived.map(row)}</ul>
        </details>
      )}

      <NewItemDialog item={newItem} onClose={() => setNewItem(null)} />
      <RenameDialog
        name={renaming?.name ?? null}
        onSave={(name) => renaming && run(() => renameAction(renaming.table, renaming.id, name))}
        onClose={() => setRenaming(null)}
      />
      <ConfirmDelete
        name={deleting?.name ?? null}
        description={
          deleting?.table === "pm_folders"
            ? "Its lists are kept and move up to the space."
            : "Only empty lists can be deleted. Archive it instead to keep its tasks."
        }
        onConfirm={() => deleting && run(() => removeAction(deleting.table, deleting.id))}
        onClose={() => setDeleting(null)}
      />
    </section>
  );
}
