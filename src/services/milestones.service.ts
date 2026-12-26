import type { Milestone } from "@/types/pm";
import { check, checkDeleted, type Client } from "./client";

export interface MilestoneInput {
  title: string;
  date: string;
  /** null = the whole team */
  space_id: string | null;
  description: string | null;
}

/** Soonest first. Milestones of archived spaces are left out. */
export async function listMilestones(db: Client, from?: string): Promise<Milestone[]> {
  let query = db.from("pm_milestones").select("*, space:pm_spaces (name, color, archived_at)");
  if (from) query = query.gte("date", from);
  const { data, error } = await query.order("date").order("id");
  check(error, "load milestones");
  return data!.filter((m) => !m.space?.archived_at);
}

export async function saveMilestone(db: Client, id: string | null, input: MilestoneInput): Promise<void> {
  const row = { ...input, title: input.title.trim(), description: input.description?.trim() || null };
  if (!id) {
    const { error } = await db.from("pm_milestones").insert(row);
    return check(error, "add milestone");
  }
  const { data, error } = await db.from("pm_milestones").update(row).eq("id", id).select("id");
  check(error, "save milestone");
  if (!data!.length) throw new Error("This milestone no longer exists");
}

export async function deleteMilestone(db: Client, id: string): Promise<void> {
  const { data, error } = await db.from("pm_milestones").delete().eq("id", id).select("id");
  check(error, "delete milestone");
  checkDeleted(data, "delete milestone");
}
