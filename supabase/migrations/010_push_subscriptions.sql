-- StudyForge — migration 010 (web push subscriptions, issue #38)
-- Run this after 009. Safe to run several times.
--
-- One row per browser/device that opted in. The app can only manage its own
-- rows; the sender Edge Function reads them with the service role.

begin;

create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  -- Push service endpoint (Chrome, Firefox, Apple). Unique: one row per subscription.
  endpoint text not null unique check (char_length(endpoint) between 1 and 2048),
  p256dh text not null check (char_length(p256dh) between 1 and 255),
  auth text not null check (char_length(auth) between 1 and 255),
  user_agent text check (char_length(user_agent) <= 300),
  created_at timestamptz not null default now()
);

create index if not exists idx_push_subscriptions_user
  on public.push_subscriptions (user_id);

alter table public.push_subscriptions enable row level security;

drop policy if exists "Users manage own push subscriptions" on public.push_subscriptions;
create policy "Users manage own push subscriptions"
  on public.push_subscriptions for all
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

commit;
