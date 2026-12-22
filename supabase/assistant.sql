-- Tennis assistant — run in the Supabase SQL Editor after matchmaking.sql and
-- before setting ANTHROPIC_API_KEY. The chat box refuses to answer until
-- assistant_usage exists, because that table is what limits spending.
--
-- Unlike the other tables, nothing here is readable with the public anon key.

create table if not exists public.assistant_usage (
  id bigint generated always as identity primary key,
  -- Keyed hash of the visitor's IP address, never the address itself.
  visitor text not null,
  input_tokens int,
  output_tokens int,
  created_at timestamptz not null default now()
);

create index if not exists assistant_usage_visitor_idx
  on public.assistant_usage (visitor, created_at desc);
create index if not exists assistant_usage_created_idx
  on public.assistant_usage (created_at desc);

-- RLS with no policies: only the server's service_role key gets in.
alter table public.assistant_usage enable row level security;
revoke all on public.assistant_usage from anon, authenticated;
grant select, insert, update, delete on public.assistant_usage to service_role;

-- RESERVED, not read by the app yet. Courts live in lib/courtResources.ts for
-- now; move them here when staff need to edit listings without a deploy.
create table if not exists public.court_resources (
  id text primary key,
  name text not null,
  town text,
  kind text not null check (kind in ('municipal', 'state', 'indoor', 'platform')),
  method text not null check (method in ('online', 'request', 'walkup')),
  access text not null check (access in ('anyone', 'residents', 'ask')),
  platform text,
  url text not null check (url like 'https://%'),
  phone text,
  note_en text not null,
  note_zh text not null,
  source text not null,
  confirmed boolean not null default false,
  keywords text[] not null default '{}',
  checked_on date not null default current_date
);

alter table public.court_resources enable row level security;
drop policy if exists "public read court resources" on public.court_resources;
create policy "public read court resources" on public.court_resources
  for select using (true);
grant select on public.court_resources to anon, authenticated;
grant select, insert, update, delete on public.court_resources to service_role;
