-- Cyber Raksha — Supabase Schema & Row Level Security (RLS)
-- Paste this entire file into the Supabase SQL Editor and run it once.

-- 1. PROFILES TABLE
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '' check (char_length(display_name) <= 80),
  preferred_mode text not null default 'student' check (preferred_mode in ('student', 'senior')),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles
  for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Automatically create a profile row when a new user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, preferred_mode)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', ''),
    case
      when (new.raw_user_meta_data ->> 'preferred_mode') = 'senior' then 'senior'
      else 'student'
    end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. PROGRESS TABLE
create table if not exists public.progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  learned_category_ids text[] not null default '{}',
  practice_answers jsonb not null default '{}'::jsonb,
  checker_usage_count integer not null default 0 check (checker_usage_count >= 0),
  updated_at timestamptz not null default now()
);

alter table public.progress enable row level security;

drop policy if exists "Users can view own progress" on public.progress;
create policy "Users can view own progress"
  on public.progress
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own progress" on public.progress;
create policy "Users can insert own progress"
  on public.progress
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own progress" on public.progress;
create policy "Users can update own progress"
  on public.progress
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own progress" on public.progress;
create policy "Users can delete own progress"
  on public.progress
  for delete
  to authenticated
  using (auth.uid() = user_id);

-- 3. SCAM REPORTS TABLE
create table if not exists public.scam_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category_id text not null,
  description text not null check (char_length(trim(description)) > 0 and char_length(description) <= 500),
  channel text not null check (channel in ('SMS', 'WhatsApp', 'Email', 'Call', 'Website', 'Other')),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create index if not exists scam_reports_status_created_idx
  on public.scam_reports (status, created_at desc);

alter table public.scam_reports enable row level security;

-- Logged-in users can only insert their own reports with status = 'pending'
drop policy if exists "Authenticated users can submit pending reports" on public.scam_reports;
create policy "Authenticated users can submit pending reports"
  on public.scam_reports
  for insert
  to authenticated
  with check (auth.uid() = user_id and status = 'pending');

-- Users can only view their own submissions directly (prevents exposing other users' user_id)
drop policy if exists "Users can view own reports" on public.scam_reports;
create policy "Users can view own reports"
  on public.scam_reports
  for select
  to authenticated
  using (auth.uid() = user_id);

-- Note: No UPDATE or DELETE policies are granted to authenticated users,
-- so users cannot change report status. Approve/reject reports via the Supabase Dashboard.

-- 4. PUBLIC APPROVED REPORTS VIEW (does not expose user_id)
-- Runs with view owner privileges so anon/authenticated callers can read approved reports
-- without exposing user_id or pending/rejected rows from scam_reports.
create or replace view public.approved_scam_reports as
select
  id,
  category_id,
  description,
  channel,
  created_at
from public.scam_reports
where status = 'approved'
order by created_at desc;

revoke all on public.approved_scam_reports from public;
grant select on public.approved_scam_reports to anon, authenticated;
