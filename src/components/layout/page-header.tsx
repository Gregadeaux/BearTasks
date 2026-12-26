import Link from "next/link";
import { SidebarTrigger } from "@/components/ui/sidebar";

interface Props {
  title: string;
  parent?: { label: string; href: string };
}

export function PageHeader({ title, parent }: Props) {
  return (
    <header className="sticky top-0 z-30 flex h-12 shrink-0 items-center gap-2 border-b bg-background px-3">
      <SidebarTrigger />
      <span aria-hidden className="mr-1 h-4 w-px bg-border" />
      {parent && (
        <>
          <Link href={parent.href} className="max-w-40 truncate text-sm text-muted-foreground hover:text-foreground">
            {parent.label}
          </Link>
          <span aria-hidden className="text-sm text-muted-foreground">/</span>
        </>
      )}
      <h1 className="min-w-0 truncate text-sm font-semibold">{title}</h1>
    </header>
  );
}
