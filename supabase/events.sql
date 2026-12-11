-- Run once in Supabase: SQL Editor > New query > paste > Run.
create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  summary text,
  description text default '',
  starts_at timestamptz not null,
  ends_at timestamptz,
  venue text,
  location_url text check (location_url is null or location_url ~* '^https?://'),
  cover_url text,
  status text not null default 'draft' check (status in ('draft','published','cancelled','archived')),
  recap text default '',
  attendees integer check (attendees is null or attendees >= 0),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create trigger events_touch before update on events for each row execute function touch_updated_at();
alter table events enable row level security;
create policy "public reads live events" on events for select using (status in ('published','cancelled') or is_staff());
create policy "staff insert events" on events for insert with check (is_staff());
create policy "staff update events" on events for update using (is_staff()) with check (is_staff());
create policy "staff delete events" on events for delete using (is_staff());
grant select on events to anon;
grant all on events to authenticated;
