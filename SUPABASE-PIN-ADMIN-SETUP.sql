-- Nano Challenge: public submissions + server-only PIN administrator
-- Run this once in the Supabase SQL Editor for the nano-challenge project.
-- Admin reads/updates are performed only by the nano-admin Edge Function using its server secret key.

begin;

-- Public can submit pending ideas and read approved ideas only.
alter table public.ideas enable row level security;
revoke all on public.ideas from anon, authenticated;
grant insert, select on public.ideas to anon, authenticated;
drop policy if exists "Anyone can submit ideas" on public.ideas;
drop policy if exists "Anyone can view approved ideas" on public.ideas;
drop policy if exists "Nano admins can view all ideas" on public.ideas;
drop policy if exists "Nano admins can update idea status" on public.ideas;
drop policy if exists "Public can submit pending ideas" on public.ideas;
drop policy if exists "Public can read approved ideas" on public.ideas;
create policy "Public can submit pending ideas" on public.ideas
for insert to anon, authenticated
with check (status='pending'
  and length(trim(full_name)) between 2 and 100
  and length(trim(invention_title)) between 2 and 150
  and length(trim(description)) between 10 and 5000);
create policy "Public can read approved ideas" on public.ideas
for select to anon, authenticated using (status='approved');

-- Winners are public-readable. Only the server Edge Function may modify them.
create table if not exists public.nano_winners (
  place integer primary key check (place between 1 and 3),
  idea_id uuid not null unique references public.ideas(id) on delete cascade,
  updated_at timestamptz not null default now()
);
alter table public.nano_winners enable row level security;
revoke all on public.nano_winners from anon, authenticated;
grant select on public.nano_winners to anon, authenticated;
drop policy if exists "Public can view winners" on public.nano_winners;
drop policy if exists "Admins manage winners" on public.nano_winners;
create policy "Public can view winners" on public.nano_winners
for select to anon, authenticated using (true);

commit;
