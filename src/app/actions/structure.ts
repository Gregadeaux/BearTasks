"use server";

import { revalidatePath } from "next/cache";
import { requireLead, requireUser } from "@/lib/supabase/guards";
import { toResult } from "@/lib/result";
import type { StatusCategory } from "@/types/pm";
import * as structure from "@/services/structure.service";
import type { Container } from "@/services/structure.service";

/** The sidebar lives in the layout, so structure changes refresh all of it. */
const refresh = () => revalidatePath("/", "layout");

export async function createSpaceAction(name: string, color: string) {
  return toResult(async () => {
    const { supabase } = await requireUser();
    const { id } = await structure.createSpace(supabase, { name, color });
    refresh();
    return id;
  });
}

export async function createFolderAction(spaceId: string, name: string) {
  return toResult(async () => {
    const { supabase } = await requireUser();
    await structure.createFolder(supabase, spaceId, name);
    refresh();
  });
}

export async function createListAction(spaceId: string, folderId: string | null, name: string) {
  return toResult(async () => {
    const { supabase } = await requireUser();
    const { id } = await structure.createList(supabase, { spaceId, folderId, name });
    refresh();
    return id;
  });
}

export async function renameAction(table: Container, id: string, name: string) {
  return toResult(async () => {
    const { supabase } = await requireUser();
    await structure.rename(supabase, table, id, name);
    refresh();
  });
}

export async function setSpaceColorAction(id: string, color: string) {
  return toResult(async () => {
    const { supabase } = await requireUser();
    await structure.setSpaceColor(supabase, id, color);
    refresh();
  });
}

export async function moveListAction(id: string, folderId: string | null) {
  return toResult(async () => {
    const { supabase } = await requireUser();
    await structure.moveList(supabase, id, folderId);
    refresh();
  });
}

export async function setArchivedAction(table: "pm_spaces" | "pm_lists", id: string, archived: boolean) {
  return toResult(async () => {
    const { supabase } = await requireLead();
    await structure.setArchived(supabase, table, id, archived);
    refresh();
  });
}

export async function removeAction(table: Container, id: string) {
  return toResult(async () => {
    const { supabase } = await requireLead();
    await structure.remove(supabase, table, id);
    refresh();
  });
}

export async function createStatusAction(
  spaceId: string,
  input: { name: string; color: string; category: StatusCategory },
) {
  return toResult(async () => {
    const { supabase } = await requireUser();
    await structure.createStatus(supabase, spaceId, input);
    refresh();
  });
}

export async function updateStatusAction(id: string, patch: { name?: string; color?: string }) {
  return toResult(async () => {
    const { supabase } = await requireUser();
    await structure.updateStatus(supabase, id, patch);
    refresh();
  });
}

export async function swapStatusesAction(
  a: { id: string; position: number },
  b: { id: string; position: number },
) {
  return toResult(async () => {
    const { supabase } = await requireUser();
    await structure.updateStatus(supabase, a.id, { position: b.position });
    await structure.updateStatus(supabase, b.id, { position: a.position });
    refresh();
  });
}

export async function deleteStatusAction(spaceId: string, id: string) {
  return toResult(async () => {
    const { supabase } = await requireLead();
    await structure.deleteStatus(supabase, spaceId, id);
    refresh();
  });
}
