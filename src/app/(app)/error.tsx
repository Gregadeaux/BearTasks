"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="grid flex-1 place-items-center p-6 text-center">
      <div className="space-y-3">
        <p className="text-sm text-muted-foreground">Could not load this page.</p>
        <Button onClick={reset}>Try again</Button>
      </div>
    </main>
  );
}
