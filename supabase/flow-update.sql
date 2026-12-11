-- Run once in Supabase: SQL Editor > New query > paste > Run.
alter table volunteer_applications add column if not exists confirmation_sent_at timestamptz;
-- Edge Functions use the service role; make sure it can reach the tables.
grant usage on schema public to service_role;
grant all on volunteer_applications, donation_pledges, form_settings, profiles to service_role;
