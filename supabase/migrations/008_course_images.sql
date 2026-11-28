-- StudyForge — migration 008 (figures embedded in PPTX / ODP decks)
-- Run this after 007. Safe to run several times.
--
-- Slide diagrams are kept next to the course text and linked to the question
-- they illustrate. The Edge Functions write with the service role; the app
-- can only read images belonging to its own courses.

begin;

create table if not exists public.course_images (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses on delete cascade,
  mime text not null check (mime in ('image/png', 'image/jpeg', 'image/gif', 'image/webp')),
  data text not null,
  created_at timestamptz not null default now()
);
create index if not exists idx_course_images_course_id on public.course_images (course_id);

alter table public.course_images enable row level security;
drop policy if exists "Users can view images of own courses" on public.course_images;
create policy "Users can view images of own courses"
  on public.course_images for select
  to authenticated
  using (course_id in (select id from public.courses where user_id = auth.uid()));

alter table public.quizzes
  add column if not exists image_id uuid references public.course_images on delete set null;
create index if not exists idx_quizzes_image_id on public.quizzes (image_id);

commit;
