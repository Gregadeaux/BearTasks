---
name: architecture
description: How BearTasks is put together. Use when adding any feature, page, service or schema change.
---

# BearTasks architecture

`app/` (thin pages, server actions) → `components/` → `services/` (all queries,
Supabase client passed in) → `lib/` and `types/`. Dependencies point down only.

1. **Schema lives in the BearParts repo.** Add a numbered migration there, then
   regenerate `src/types/database.ts` (`supabase gen types`). Only touch `pm_*`
   tables; `profiles` is read-only here. New tables need the "approved members
   only" restrictive policy and a lead-only delete policy (copy 0030).
2. **Actions return `Result`** via `toResult`; clients call `unwrap`. Production
   builds hide thrown messages.
3. **Destructive = lead.** Delete and archive use `requireLead()` plus RLS;
   `useCan()` only hides buttons. RLS refuses deletes silently, so check the
   returned rows (`checkDeleted`).
4. **Read lists with `fetchAll`.** Supabase cuts any query off at 1,000 rows.
5. **Task state goes through `useListTasks`**: optimistic update, save, refetch.
   Send one field per save so people editing together don't overwrite each other.
6. **Live updates** only through `useLiveTable`. Assignee and tag rows aren't
   live; their services bump the task instead.
7. **Dates are `yyyy-MM-dd` strings.** Use `useToday()` / `LocalTime` for
   anything depending on the viewer's clock; the server is in UTC.
8. **Database triggers own** `space_id`, the default status, `completed_at`, and
   remapping statuses when a task changes space.
9. Test at 390px wide. Dragging doesn't work on touch, so everything it does to
   status must also work from the status dot.
