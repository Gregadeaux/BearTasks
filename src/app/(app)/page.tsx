import { createClient } from "@/lib/supabase/server";
import { getViewer } from "@/lib/supabase/guards";
import { shiftDay } from "@/lib/calendar";
import { todayISO } from "@/lib/dates";
import { listMilestones } from "@/services/milestones.service";
import { listMyTasks } from "@/services/tasks.service";
import { NextMilestones } from "@/components/calendar/next-milestones";
import { PageHeader } from "@/components/layout/page-header";
import { MyTasks } from "@/components/tasks/my-tasks";

export const metadata = { title: "My tasks" };

export default async function HomePage() {
  const viewer = await getViewer();
  if (!viewer) return null;
  const db = await createClient();
  const [tasks, milestones] = await Promise.all([
    listMyTasks(db, viewer.userId),
    listMilestones(db, shiftDay(todayISO(), -1)), // the viewer's day can be behind the server's
  ]);

  return (
    <>
      <PageHeader title="My tasks" />
      <main className="mx-auto w-full max-w-3xl space-y-4 p-4">
        <NextMilestones milestones={milestones} />
        <MyTasks tasks={tasks} />
      </main>
    </>
  );
}
