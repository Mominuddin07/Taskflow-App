<div align="center">

# TaskFlow

**A real-time, private task manager built with Next.js 16, Supabase and Postgres row-level security.**

![Next.js](https://img.shields.io/badge/Next.js_16-000?logo=nextdotjs&logoColor=fff)
![TypeScript](https://img.shields.io/badge/TypeScript-3178c6?logo=typescript&logoColor=fff)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169e1?logo=postgresql&logoColor=fff)
![Supabase](https://img.shields.io/badge/Supabase-3ecf8e?logo=supabase&logoColor=fff)
![Tailwind](https://img.shields.io/badge/Tailwind_v4-06b6d4?logo=tailwindcss&logoColor=fff)
![Tests](https://img.shields.io/badge/tests-22_passing-22c55e)

### [🚀 Live demo: taskflow-app-yb08.onrender.com](https://taskflow-app-yb08.onrender.com)

<sub>Hosted on Render's free tier, so the first visit after a quiet spell can take ~30–60 s to wake up.</sub>

![TaskFlow landing page](docs/screenshots/hero.jpg)

</div>

## Highlights

- **Database-level privacy.** Every query runs through Postgres row-level security (RLS). Integration tests prove that one user can't read, edit, delete or impersonate another, even when calling the API directly.
- **Real-time sync.** Changes appear instantly in every open tab and device via Supabase Realtime, which respects the same RLS rules.
- **Optimistic UI.** Every action renders immediately with `useOptimistic` and rolls back automatically if the server rejects it.
- **Undo, confetti and keyboard shortcuts.** Undo a delete from the toast, get confetti when you clear your list, and press `N`, `/`, `1–5` or `?` to drive the app from the keyboard.
- **Polished, animated UI.** A dark glassmorphism design, an aurora backdrop, a self-playing product demo with an animated cursor, spring-physics list animations and a responsive layout.

| App | Sign in |
|---|---|
| ![Task dashboard](docs/screenshots/app.jpg) | ![Login page](docs/screenshots/login.jpg) |
| **Hero demo (animated)** | **Features** |
| ![Self-playing demo](docs/screenshots/demo.jpg) | ![Feature grid](docs/screenshots/features.jpg) |

## Features

**Tasks**: create, complete, edit inline, delete with undo, priorities (high/medium/low), due dates with *Overdue*, *Today* and *Tomorrow* labels.
**Views**: All, Today (including overdue), Upcoming, Overdue, Completed, each with live counts.
**Find**: instant search, plus sorting by smart order (most urgent first), due date, priority or newest.
**Dashboard**: an animated progress ring and counters for due today, overdue and completed.
**Auth**: email and password sign-up and login, email confirmation, a password strength meter, sessions kept fresh in HTTP-only cookies.
**Accessibility**: labelled controls, `role="checkbox"` and `dialog`, visible focus rings, and `prefers-reduced-motion` respected everywhere.

## Architecture

```
Browser ──► proxy.ts ──► Server Component / Server Action ──► Supabase Postgres (RLS)
  ▲         refresh        verify JWT (getClaims)              only rows where
  │         session        validate input (Zod)                user_id = auth.uid()
  └──────────── Supabase Realtime (RLS-filtered change events) ◄──┘
```

| Layer | Where | Responsibility |
|---|---|---|
| Database | `supabase/migrations/` | Table, CHECK constraints, timestamp trigger, **4 RLS policies**, realtime publication |
| Proxy | `src/proxy.ts` | Refreshes the session cookie; optimistic redirects |
| Data | `src/app/tasks/page.tsx` | Server Component that streams tasks inside `<Suspense>` (skeleton meanwhile) |
| Mutations | `src/app/tasks/actions.ts` | Server Actions: authenticate, validate with Zod, write, `refresh()` |
| Client | `src/components/app/` | `useOptimistic` state, views, realtime hook, shortcuts, toasts |
| Marketing | `src/components/marketing/` | Landing page, animated demo, feature visuals |

**Defense in depth.** The proxy redirect is there for UX. Zod and the server-side JWT check give clear errors. **RLS is the real boundary**: even if the app code had a bug, Postgres would still refuse cross-user access.

## Testing

```bash
npm test            # unit tests: views, sorting, due-date logic
npm run test:rls    # integration tests against a real local Postgres (needs: npx supabase start)
```

The RLS suite creates two throwaway users and checks that:
- one user can't list, fetch, update or delete another user's task
- a user can't insert a task as someone else, or hand off their own task to someone else
- anonymous requests are denied outright
- blank titles are rejected and `completed_at` is stamped or cleared by the trigger

The unit tests caught a real off-by-one bug in month handling in `daysBetween` (JavaScript months are 0-based).

**CI** (`.github/workflows/ci.yml`) runs lint, type check, unit tests and a production build, plus a second job that boots Supabase in Docker and runs the RLS suite on every push.

## Run it locally

Requires Node 20+ and Docker.

```bash
npm install
npx supabase start            # local Postgres + Auth + Realtime; applies migrations
cp .env.example .env.local    # then paste API_URL + PUBLISHABLE_KEY from `npx supabase status`
npm run dev                   # http://localhost:3000
```

Open Supabase Studio at http://127.0.0.1:54323 to browse the data. Local sign-ups log in immediately (email confirmation is off in `supabase/config.jsonc`).

### Using Supabase cloud instead
Create a project, run both files in `supabase/migrations/` in the SQL editor, put its URL and publishable key in `.env.local`, and add `http://localhost:3000/auth/confirm` under *Authentication → URL Configuration*.

## Deploy
The live demo runs on **[Render](https://render.com)** (Node web service) with a **Supabase cloud** project:

1. **Supabase:** create a project and run both files in `supabase/migrations/` in the SQL editor.
2. **Render:** New → Web Service from this repo. Build: `npm ci && npm run build`, Start: `npm start`.
3. **Env vars:** `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (the publishable key only, never the secret key) and `NODE_VERSION=24`. These are baked in at build time, so redeploy after changing them.
4. **Supabase → Authentication → URL Configuration:** set the Site URL to the Render URL and add `<render-url>/auth/confirm` to the redirect URLs.

Render redeploys automatically on every push to `main`. Vercel works the same way.

## Local demo accounts
Created against the **local** Supabase stack only (`npx supabase start`); they don't exist anywhere else.

| Email | Password |
|---|---|
| alice@example.com | demo-6db08e73 |
| bob@example.com | demo-6db08e73 |
