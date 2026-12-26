import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

/** Injected into every service, so the same code runs on the server and in the browser. */
export type Client = SupabaseClient<Database>;

interface DbError {
  message: string;
  code?: string;
}

/** Throw a readable error; `known` maps Postgres codes to friendlier text. */
export function check(error: DbError | null, what: string, known: Record<string, string> = {}): void {
  if (!error) return;
  throw new Error((error.code && known[error.code]) || `Could not ${what}: ${error.message}`);
}

/** RLS hides rows you may not delete, so a refused delete looks like zero rows. */
export function checkDeleted(rows: unknown[] | null, what: string): void {
  if (!rows?.length) throw new Error(`Could not ${what}: not found, or you don't have permission`);
}

const PAGE = 1000;

/** Supabase silently caps a query at 1,000 rows — read every page. */
export async function fetchAll<T>(
  what: string,
  page: (from: number, to: number) => PromiseLike<{ data: unknown; error: DbError | null }>,
): Promise<T[]> {
  const rows: T[] = [];
  for (;;) {
    const { data, error } = await page(rows.length, rows.length + PAGE - 1);
    check(error, what);
    const batch = (data ?? []) as T[];
    rows.push(...batch);
    if (batch.length < PAGE) return rows;
  }
}
