import type { Person } from "@/types/pm";
import { initials } from "@/lib/format";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const MAX = 3;

/** Overlapping faces, collapsing into +N. */
export function AvatarStack({ people }: { people: Person[] }) {
  if (!people.length) return null;
  return (
    <span className="flex shrink-0 -space-x-1.5" title={people.map((p) => p.display_name).join(", ")}>
      {people.slice(0, MAX).map((p) => (
        <Avatar key={p.id} size="sm" className="ring-2 ring-background">
          {p.avatar_url && <AvatarImage src={p.avatar_url} alt={p.display_name} referrerPolicy="no-referrer" />}
          <AvatarFallback>{initials(p.display_name)}</AvatarFallback>
        </Avatar>
      ))}
      {people.length > MAX && (
        <span className="z-10 flex size-6 items-center justify-center rounded-full bg-muted text-[10px] ring-2 ring-background">
          +{people.length - MAX}
        </span>
      )}
    </span>
  );
}
