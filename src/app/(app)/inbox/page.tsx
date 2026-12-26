import { createClient } from "@/lib/supabase/server";
import { listNotifications } from "@/services/inbox.service";
import { PageHeader } from "@/components/layout/page-header";
import { Inbox } from "@/components/inbox/inbox";

export const metadata = { title: "Inbox" };

export default async function InboxPage() {
  const initial = await listNotifications(await createClient());
  return (
    <>
      <PageHeader title="Inbox" />
      <main className="mx-auto w-full max-w-3xl p-4">
        <Inbox initial={initial} />
      </main>
    </>
  );
}
