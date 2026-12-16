-- Broadcast row changes on tasks so other open tabs/devices update live.
-- Supabase Realtime applies the same RLS policies, so users only receive
-- inserts/updates for their own rows.
alter publication supabase_realtime add table public.tasks;
