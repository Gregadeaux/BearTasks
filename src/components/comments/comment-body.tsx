import { parseComment } from "@/lib/mentions";

/** Comment text with mentions as chips. */
export function CommentBody({ body }: { body: string }) {
  return (
    <p className="text-sm break-words whitespace-pre-wrap">
      {parseComment(body).map((segment, i) =>
        segment.kind === "text" ? (
          <span key={i}>{segment.text}</span>
        ) : (
          <span key={i} className="rounded bg-sky-100 px-1 font-medium text-sky-700">
            @{segment.name}
          </span>
        ),
      )}
    </p>
  );
}
