import { createClient } from "@/lib/supabase/server";
import { getViewer } from "@/lib/supabase/guards";
import { listMyTasks } from "@/services/tasks.service";
import { PageHeader } from "@/components/layout/page-header";
import { MyTasks } from "@/components/tasks/my-tasks";

export const metadata = { title: "My tasks" };

export default async function HomePage() {
  const viewer = await getViewer();
  if (!viewer) return null;
  const tasks = await listMyTasks(await createClient(), viewer.userId);

  return (
    <>
      <PageHeader title="My tasks" />
      <main className="mx-auto w-full max-w-3xl p-4">
        <MyTasks tasks={tasks} />
      </main>
    </>
  );
}
