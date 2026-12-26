import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getViewer } from "@/lib/supabase/guards";
import { listTeam } from "@/services/profiles.service";
import { listSpaceTree } from "@/services/structure.service";
import { RoleProvider } from "@/components/auth/role-context";
import { TeamProvider } from "@/components/auth/team-context";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  if (viewer.role === "pending") redirect("/pending");

  const db = await createClient();
  const [team, spaces] = await Promise.all([listTeam(db), listSpaceTree(db)]);

  return (
    <RoleProvider role={viewer.role}>
      <TeamProvider userId={viewer.userId} team={team}>
        <SidebarProvider>
          <AppSidebar spaces={spaces} />
          <SidebarInset className="min-w-0">{children}</SidebarInset>
        </SidebarProvider>
      </TeamProvider>
    </RoleProvider>
  );
}
