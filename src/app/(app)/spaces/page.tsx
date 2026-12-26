import { createClient } from "@/lib/supabase/server";
import { listArchivedSpaces } from "@/services/structure.service";
import { PageHeader } from "@/components/layout/page-header";
import { ArchivedSpaces } from "@/components/structure/archived-spaces";

export const metadata = { title: "Archived spaces" };

export default async function ArchivedSpacesPage() {
  const spaces = await listArchivedSpaces(await createClient());
  return (
    <>
      <PageHeader title="Archived spaces" />
      <main className="mx-auto w-full max-w-3xl p-4">
        <ArchivedSpaces spaces={spaces} />
      </main>
    </>
  );
}
