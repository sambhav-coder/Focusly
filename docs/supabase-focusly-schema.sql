-- ============================================================================
-- Focusly Isolated Database Schema (Shared Supabase Project with Oil)
-- Oil tables in `public` remain completely untouched.
-- After running this SQL, expose `focusly` in:
--   Supabase Dashboard -> Settings -> API -> Exposed schemas -> add `focusly`
-- ============================================================================

create schema if not exists focusly;

grant usage on schema focusly to authenticated;
revoke all on schema focusly from anon;

-- 1. focusly.profiles
create table if not exists focusly.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  email text not null unique,
  xp integer not null default 0,
  streak_current integer not null default 0,
  streak_best integer not null default 0,
  streak_last_day date,
  gamification jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. focusly.learning_goals
create table if not exists focusly.learning_goals (
  user_id uuid primary key references auth.users (id) on delete cascade,
  dsa_enabled boolean not null default false,
  flutter_enabled boolean not null default false,
  active_track text check (active_track in ('dsa', 'flutter')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint focusly_at_least_one_goal check (dsa_enabled or flutter_enabled)
);

-- 3. focusly.user_settings
create table if not exists focusly.user_settings (
  user_id uuid primary key references auth.users (id) on delete cascade,
  reduced_motion boolean not null default false,
  timer_minutes integer not null default 25,
  ui_state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 4. focusly.dsa_progress
create table if not exists focusly.dsa_progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  topics jsonb not null default '{}'::jsonb,
  questions jsonb not null default '{}'::jsonb,
  concepts jsonb not null default '{}'::jsonb,
  quizzes jsonb not null default '{}'::jsonb,
  certificates jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 5. focusly.flutter_progress
create table if not exists focusly.flutter_progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  topics jsonb not null default '{}'::jsonb,
  projects jsonb not null default '{}'::jsonb,
  quizzes jsonb not null default '{}'::jsonb,
  certificates jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 6. focusly.lessons
create table if not exists focusly.lessons (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  track text not null check (track in ('dsa', 'flutter')),
  lesson_id text not null,
  status text not null default 'completed' check (status in ('not_started', 'in_progress', 'completed')),
  notes text not null default '',
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (user_id, lesson_id)
);

create index if not exists idx_focusly_lessons_user_track on focusly.lessons (user_id, track);

-- Enable Row Level Security
alter table focusly.profiles enable row level security;
alter table focusly.learning_goals enable row level security;
alter table focusly.user_settings enable row level security;
alter table focusly.dsa_progress enable row level security;
alter table focusly.flutter_progress enable row level security;
alter table focusly.lessons enable row level security;

revoke all on all tables in schema focusly from anon;
grant select, insert, update, delete on all tables in schema focusly to authenticated;

-- Ownership RLS policies for all 6 tables
do $$
declare
  tbl text;
begin
  foreach tbl in array array['profiles', 'learning_goals', 'user_settings', 'dsa_progress', 'flutter_progress', 'lessons']
  loop
    execute format('drop policy if exists "focusly_%s_select" on focusly.%I', tbl, tbl);
    execute format('create policy "focusly_%s_select" on focusly.%I for select to authenticated using ((select auth.uid()) = user_id)', tbl, tbl);

    execute format('drop policy if exists "focusly_%s_insert" on focusly.%I', tbl, tbl);
    execute format('create policy "focusly_%s_insert" on focusly.%I for insert to authenticated with check ((select auth.uid()) = user_id)', tbl, tbl);

    execute format('drop policy if exists "focusly_%s_update" on focusly.%I', tbl, tbl);
    execute format('create policy "focusly_%s_update" on focusly.%I for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', tbl, tbl);

    execute format('drop policy if exists "focusly_%s_delete" on focusly.%I', tbl, tbl);
    execute format('create policy "focusly_%s_delete" on focusly.%I for delete to authenticated using ((select auth.uid()) = user_id)', tbl, tbl);
  end loop;
end $$;
