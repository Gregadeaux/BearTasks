/**
 * Server actions return this instead of throwing: production builds replace
 * thrown messages with a generic one, so the user would never see why.
 */
export type Result<T> = { ok: true; data: T } | { ok: false; error: string };

export async function toResult<T>(run: () => Promise<T>): Promise<Result<T>> {
  try {
    return { ok: true, data: await run() };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Something went wrong" };
  }
}

/** Client side: back to a value or a thrown Error with the real message. */
export async function unwrap<T>(result: Promise<Result<T>>): Promise<T> {
  const r = await result;
  if (!r.ok) throw new Error(r.error);
  return r.data;
}
