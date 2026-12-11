-- Run this whole file once in Supabase: SQL Editor > New query > Run.
-- Public visitors can NOT read or write tables directly. Form submissions go through the
-- `submit-form` Edge Function (service role). Staff access is controlled by the `profiles` table.

create extension if not exists pgcrypto;

create table if not exists profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text,
  role text not null check (role in ('admin','editor')),
  created_at timestamptz default now()
);

create or replace function public.current_role_name() returns text
language sql stable security definer set search_path = public as $$ select role from profiles where id = auth.uid() $$;
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$ select coalesce(public.current_role_name() = 'admin', false) $$;
create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$ select coalesce(public.current_role_name() in ('admin','editor'), false) $$;

create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

create table if not exists form_settings (
  key text primary key check (key in ('volunteer','donation')),
  is_open boolean not null default true,
  closed_message text not null default 'This form is not accepting responses right now. Please check back soon.',
  updated_at timestamptz default now()
);
insert into form_settings (key) values ('volunteer'),('donation') on conflict do nothing;

create table if not exists volunteer_applications (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  status text not null default 'new' check (status in ('new','in_review','accepted','declined','archived')),
  full_name text not null, email text not null, phone text not null, city text,
  age_group text, role_interest text not null, role_details jsonb default '{}'::jsonb,
  availability text, hours_per_week text, motivation text,
  consent boolean not null default false, notes text, ip_hash text
);
create table if not exists donation_pledges (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  status text not null default 'new' check (status in ('new','contacted','completed','archived')),
  donor_type text not null, full_name text not null, org_name text, designation text,
  email text not null, phone text not null, city text,
  amount numeric not null, frequency text not null, purpose text, wants_80g boolean default false,
  message text, consent boolean not null default false, notes text, ip_hash text
);
create index if not exists vol_ip_idx on volunteer_applications (ip_hash, created_at);
create index if not exists don_ip_idx on donation_pledges (ip_hash, created_at);

create table if not exists posts (
  id uuid primary key default gen_random_uuid(),
  title text not null, slug text not null unique, excerpt text, content text default '',
  cover_url text, status text not null default 'draft' check (status in ('draft','published','archived')),
  author_id uuid references auth.users, published_at timestamptz,
  created_at timestamptz default now(), updated_at timestamptz default now()
);
create table if not exists media (
  id uuid primary key default gen_random_uuid(),
  path text not null unique, url text not null, alt text default '', mime text, size bigint,
  archived boolean not null default false, created_at timestamptz default now()
);
create trigger posts_touch before update on posts for each row execute function touch_updated_at();
create trigger settings_touch before update on form_settings for each row execute function touch_updated_at();

alter table profiles enable row level security;
alter table form_settings enable row level security;
alter table volunteer_applications enable row level security;
alter table donation_pledges enable row level security;
alter table posts enable row level security;
alter table media enable row level security;

create policy "own profile" on profiles for select using (id = auth.uid() or is_admin());
create policy "read form settings" on form_settings for select using (true);
create policy "admin write settings" on form_settings for update using (is_admin()) with check (is_admin());
create policy "admin volunteers" on volunteer_applications for all using (is_admin()) with check (is_admin());
create policy "admin donations" on donation_pledges for all using (is_admin()) with check (is_admin());
create policy "public reads published posts" on posts for select using (status = 'published' or is_staff());
create policy "staff write posts" on posts for insert with check (is_staff());
create policy "staff update posts" on posts for update using (is_staff()) with check (is_staff());
create policy "staff delete posts" on posts for delete using (is_staff());
create policy "staff media" on media for all using (is_staff()) with check (is_staff());

-- Storage: public bucket for site images, private bucket for future sensitive documents.
insert into storage.buckets (id, name, public) values ('public-media','public-media',true) on conflict do nothing;
insert into storage.buckets (id, name, public) values ('private-docs','private-docs',false) on conflict do nothing;
create policy "staff list public-media" on storage.objects for select using (bucket_id = 'public-media' and is_staff());
create policy "staff upload public-media" on storage.objects for insert with check (bucket_id = 'public-media' and is_staff());
create policy "staff update public-media" on storage.objects for update using (bucket_id = 'public-media' and is_staff());
create policy "staff delete public-media" on storage.objects for delete using (bucket_id = 'public-media' and is_staff());
create policy "admin private-docs" on storage.objects for all using (bucket_id = 'private-docs' and is_admin()) with check (bucket_id = 'private-docs' and is_admin());
