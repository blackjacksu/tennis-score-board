-- Apply after matchmaking.sql. Existing requests remain readable.
alter table public.play_requests add column if not exists preferences jsonb;
alter table public.play_requests add column if not exists presence_id uuid;

-- Only the server can publish activity using a private, signed browser cookie.
create table if not exists public.play_presence (
  id uuid primary key,
  last_seen timestamptz not null default now()
);
alter table public.play_presence enable row level security;
drop policy if exists "read recent tennis activity" on public.play_presence;
create policy "read recent tennis activity" on public.play_presence for select
  using (last_seen > now() - interval '90 seconds');
grant select on public.play_presence to anon, authenticated;
grant select,insert,update,delete on public.play_presence to service_role;
