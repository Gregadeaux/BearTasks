"use client";

import { createContext, useContext } from "react";
import type { Person } from "@/types/pm";

const TeamContext = createContext<{ userId: string; team: Person[] } | null>(null);

export function TeamProvider({ userId, team, children }: { userId: string; team: Person[]; children: React.ReactNode }) {
  return <TeamContext.Provider value={{ userId, team }}>{children}</TeamContext.Provider>;
}

/** Signed-in user's id plus everyone who can be assigned or mentioned. */
export function useTeam() {
  const value = useContext(TeamContext);
  if (!value) throw new Error("useTeam needs TeamProvider");
  return value;
}
