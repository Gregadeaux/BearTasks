import type { Person } from "@/types/pm";
import { check, type Client } from "./client";

/** Everyone approved — accounts and roles are managed in BearParts. */
export async function listTeam(db: Client): Promise<Person[]> {
  const { data, error } = await db
    .from("profiles")
    .select("id, display_name, avatar_url")
    .neq("role", "pending")
    .order("display_name");
  check(error, "load team");
  return data!;
}
