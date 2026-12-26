"use server";

import { requireLead, requireUser } from "@/lib/supabase/guards";
import { toResult } from "@/lib/result";
import * as milestones from "@/services/milestones.service";

export async function saveMilestoneAction(id: string | null, input: milestones.MilestoneInput) {
  return toResult(async () => {
    const { supabase } = await requireUser();
    await milestones.saveMilestone(supabase, id, input);
  });
}

export async function deleteMilestoneAction(id: string) {
  return toResult(async () => {
    const { supabase } = await requireLead();
    await milestones.deleteMilestone(supabase, id);
  });
}
