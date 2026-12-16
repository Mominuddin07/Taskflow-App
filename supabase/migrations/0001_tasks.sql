-- TaskFlow schema: one table, locked down with row-level security.
-- Run this in the Supabase SQL editor (or `supabase db push`).

create type public.task_priority as enum ('low', 'medium', 'high');

create table public.tasks (
  id          uuid primary key default gen_random_uuid(),
  -- Defaults to the caller's id, so the client never has to send (or spoof) it.
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title       text not null check (char_length(trim(title)) between 1 and 200),
  notes       text check (char_length(notes) <= 2000),
  priority    public.task_priority not null default 'medium',
  due_date    date,
  is_complete boolean not null default false,
  completed_at timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Every query filters by user, so index it (with the common sort order).
create index tasks_user_id_created_at_idx on public.tasks (user_id, created_at desc);

-- Keep updated_at / completed_at honest no matter which client writes.
create or replace function public.tasks_set_timestamps()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  if new.is_complete and (tg_op = 'INSERT' or not old.is_complete) then
    new.completed_at := now();
  elsif not new.is_complete then
    new.completed_at := null;
  end if;
  return new;
end;
$$;

create trigger tasks_set_timestamps
before insert or update on public.tasks
for each row execute function public.tasks_set_timestamps();

-- ---------------------------------------------------------------------------
-- Row-level security: the database itself refuses cross-user access, even if
-- the app code has a bug. `(select auth.uid())` is evaluated once per query
-- instead of once per row (Supabase's recommended form).
-- ---------------------------------------------------------------------------
alter table public.tasks enable row level security;

create policy "Users can read their own tasks"
  on public.tasks for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can create their own tasks"
  on public.tasks for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own tasks"
  on public.tasks for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own tasks"
  on public.tasks for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Anonymous visitors get nothing at all.
revoke all on public.tasks from anon;
