# BearTasks

Projects and tasks for the team. BearParts keeps the manufacturing side; this
app is for everything else. Both use the same Supabase project, so accounts,
roles and admin approval are shared.

- Spaces → folders → lists → tasks → subtasks
- List and board views, with statuses you can change per space
- Assignees, dates, priority, tags, files, comments with @mentions
- Calendar with drag to reschedule, and milestones for the team or one space
- My tasks, and an inbox for assignments, mentions and comments

## Roles

Managed in BearParts (Settings → Users). Pending users see nothing. Students
view, create and edit. Leads and admins also archive and delete.

## Setup

1. Apply migration `0030_project_management.sql` from the **BearParts** repo.
   All migrations live there, including the ones for this app.
2. `npm install`, then copy `.env.example` to `.env.local` and fill it in.
3. In Supabase → Auth → URL Configuration, add these redirect URLs:
   `http://localhost:3001/**` and `https://<your-domain>/**`.
4. `npm run dev` → http://localhost:3001

In development the login page also takes an email and password, for test
accounts. This repo is public: never commit credentials.

## Checks

```bash
npm run typecheck && npm run lint && npm test
```

## Deploy

`fly.toml` and `Dockerfile` are ready for Fly.io (`fly launch --copy-config`,
then `fly deploy`). The app needs no server secrets.
