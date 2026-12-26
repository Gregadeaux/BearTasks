import { createClient } from "@/lib/supabase/server";
import { listMilestones } from "@/services/milestones.service";
import { listSpaceTree } from "@/services/structure.service";
import { PageHeader } from "@/components/layout/page-header";
import { CalendarView } from "@/components/calendar/calendar-view";

export const metadata = { title: "Calendar" };

export default async function CalendarPage() {
  const db = await createClient();
  const [spaces, milestones] = await Promise.all([listSpaceTree(db), listMilestones(db)]);
  return (
    <>
      <PageHeader title="Calendar" />
      <CalendarView spaces={spaces} initialMilestones={milestones} />
    </>
  );
}
