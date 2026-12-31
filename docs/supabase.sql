-- Run once in the Supabase SQL Editor. Never put the service-role key in Focusly.
create table if not exists public.focusly_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  profile jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.focusly_profiles enable row level security;
revoke all on public.focusly_profiles from anon;
grant select, insert, update, delete on public.focusly_profiles to authenticated;

drop policy if exists "Learners can read their own Focusly profile" on public.focusly_profiles;
create policy "Learners can read their own Focusly profile"
  on public.focusly_profiles for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Learners can insert their own Focusly profile" on public.focusly_profiles;
create policy "Learners can insert their own Focusly profile"
  on public.focusly_profiles for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Learners can update their own Focusly profile" on public.focusly_profiles;
create policy "Learners can update their own Focusly profile"
  on public.focusly_profiles for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Learners can delete their own Focusly profile" on public.focusly_profiles;
create policy "Learners can delete their own Focusly profile"
  on public.focusly_profiles for delete to authenticated
  using ((select auth.uid()) = user_id);
