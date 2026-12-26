/**
 * Mentions are stored as `@[Dana Designer](user:<uuid>)`, so names with spaces
 * and later renames can't break them. Same format as BearParts comments.
 */
export type CommentSegment =
  | { kind: "text"; text: string }
  | { kind: "user"; userId: string; name: string };

const TOKEN_RE = /@\[([^\]]+)\]\(user:([0-9a-f-]{36})\)/g;

export function parseComment(body: string): CommentSegment[] {
  const segments: CommentSegment[] = [];
  let last = 0;
  for (const match of body.matchAll(TOKEN_RE)) {
    if (match.index > last) segments.push({ kind: "text", text: body.slice(last, match.index) });
    segments.push({ kind: "user", userId: match[2], name: match[1] });
    last = match.index + match[0].length;
  }
  if (last < body.length) segments.push({ kind: "text", text: body.slice(last) });
  return segments;
}

export function mentionedUserIds(body: string): string[] {
  return [...new Set(parseComment(body).flatMap((s) => (s.kind === "user" ? [s.userId] : [])))];
}

/** Turn `@Dana Designer` in a draft into tokens for the names picked while typing it. */
export function serializeMentions(draft: string, picked: Record<string, string>): string {
  // longest first, so "Dana Designer" wins over "Dana"
  return Object.keys(picked)
    .sort((a, b) => b.length - a.length)
    .reduce((text, name) => {
      const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const token = `@[${name.replaceAll("]", "")}](user:${picked[name]})`;
      return text.replace(new RegExp(`@${escaped}(?!\\w)`, "g"), () => token);
    }, draft);
}

/** Plain text for notification bodies. */
export function commentPreview(body: string, maxLength = 90): string {
  const flat = parseComment(body)
    .map((s) => (s.kind === "text" ? s.text : `@${s.name}`))
    .join("")
    .replace(/\s+/g, " ")
    .trim();
  return flat.length > maxLength ? `${flat.slice(0, maxLength - 1)}…` : flat;
}

/** The "@query" being typed at the caret, if any. */
export function activeMentionQuery(text: string, caret: number) {
  const before = text.slice(0, caret);
  const start = before.lastIndexOf("@");
  if (start === -1 || (start > 0 && !/\s/.test(before[start - 1]))) return null;
  const query = before.slice(start + 1);
  return /[\s[\]()]/.test(query) ? null : { query, start };
}
