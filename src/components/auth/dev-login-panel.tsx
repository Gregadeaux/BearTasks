"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/**
 * Email/password sign-in for local development. The /api/dev-login route
 * 404s in production. Never commit real credentials: this repo is public.
 */
export function DevLoginPanel({ next }: { next: string }) {
  const [pending, startTransition] = useTransition();

  const signIn = (form: FormData) =>
    startTransition(async () => {
      const res = await fetch("/api/dev-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(form)),
      });
      if (res.ok) location.assign(next);
      else toast.error((await res.json().catch(() => null))?.error ?? "Sign-in failed");
    });

  return (
    <form action={signIn} className="space-y-2 border-t pt-3">
      <p className="text-xs text-muted-foreground">Dev only</p>
      <Input name="email" type="email" placeholder="Email" aria-label="Email" required />
      <Input name="password" type="password" placeholder="Password" aria-label="Password" required />
      <Button type="submit" variant="outline" className="w-full" disabled={pending}>
        Sign in
      </Button>
    </form>
  );
}
