-- StudyForge — migration 009 (course tags and pinning, issue #24)
-- Run this after 008. Safe to run several times.
--
-- The dashboard can now label and pin courses. Only these two columns become
-- writable by the app: titles and extracted text stay owned by the Edge Functions.

begin;

alter table public.courses
  add column if not exists tags text[] not null default '{}',
  add column if not exists pinned boolean not null default false;

alter table public.courses drop constraint if exists courses_tags_check;
alter table public.courses add constraint courses_tags_check
  check (cardinality(tags) <= 10 and not ('' = any(tags)));

revoke update on public.courses from anon, authenticated;
grant update (tags, pinned) on public.courses to authenticated;

drop policy if exists "Users can update own course tags" on public.courses;
create policy "Users can update own course tags"
  on public.courses for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

commit;
