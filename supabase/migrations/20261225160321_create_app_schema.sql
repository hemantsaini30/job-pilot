-- JobPilot tables, row level security and the private resumes bucket.

create schema if not exists private;

-- Tables

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  email text,
  phone text,
  location text,
  current_title text,
  experience_level text check (experience_level in ('junior', 'mid', 'senior', 'lead')),
  years_experience integer check (years_experience >= 0),
  skills text[] not null default '{}',
  industries text[] not null default '{}',
  work_experience jsonb not null default '[]' check (
    case
      when jsonb_typeof(work_experience) = 'array' then jsonb_array_length(work_experience) <= 3
      else false
    end
  ),
  education jsonb check (jsonb_typeof(education) = 'object'),
  job_titles_seeking text[] not null default '{}',
  remote_preference text check (remote_preference in ('remote', 'onsite', 'hybrid', 'any')),
  preferred_locations text[] not null default '{}',
  salary_expectation text,
  cover_letter_tone text check (cover_letter_tone in ('formal', 'casual', 'enthusiastic')),
  linkedin_url text,
  portfolio_url text,
  work_authorization text check (
    work_authorization in ('citizen', 'permanent_resident', 'visa_required')
  ),
  resume_pdf_path text,
  is_complete boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.agent_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  status text not null default 'running' check (status in ('running', 'completed', 'failed')),
  job_title_searched text not null,
  location_searched text,
  jobs_found integer not null default 0 check (jobs_found >= 0),
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  -- Target for the (run_id, user_id) foreign keys, so a row cannot point at another user's run
  unique (id, user_id)
);

create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  run_id uuid,
  user_id uuid not null references public.profiles (id) on delete cascade,
  source text not null check (source in ('search', 'url')),
  external_id text,
  source_url text,
  external_apply_url text,
  title text not null,
  company text not null,
  location text,
  salary text,
  job_type text check (job_type in ('fulltime', 'parttime', 'contract')),
  about_role text,
  responsibilities text[] not null default '{}',
  requirements text[] not null default '{}',
  nice_to_have text[] not null default '{}',
  benefits text[] not null default '{}',
  about_company text,
  match_score integer check (match_score between 0 and 100),
  match_reason text,
  matched_skills text[] not null default '{}',
  missing_skills text[] not null default '{}',
  company_research jsonb check (jsonb_typeof(company_research) = 'object'),
  company_researched_at timestamptz,
  found_at timestamptz not null default now(),
  unique (id, user_id),
  -- A listing found again by a later search is not saved twice. Jobs without an external_id are unaffected
  unique (user_id, external_id),
  check ((company_research is null) = (company_researched_at is null)),
  foreign key (run_id, user_id) references public.agent_runs (id, user_id)
    on delete set null (run_id)
);

create table public.agent_logs (
  id uuid primary key default gen_random_uuid(),
  run_id uuid,
  user_id uuid not null references public.profiles (id) on delete cascade,
  message text not null,
  level text not null default 'info' check (level in ('info', 'success', 'warning', 'error')),
  job_id uuid,
  created_at timestamptz not null default now(),
  foreign key (run_id, user_id) references public.agent_runs (id, user_id) on delete cascade,
  foreign key (job_id, user_id) references public.jobs (id, user_id) on delete set null (job_id)
);

-- Indexes

create index agent_runs_user_id_started_at_idx on public.agent_runs (user_id, started_at desc);
create index jobs_user_id_found_at_idx on public.jobs (user_id, found_at desc);
create index jobs_run_id_idx on public.jobs (run_id);
create index agent_logs_user_id_created_at_idx on public.agent_logs (user_id, created_at desc);
create index agent_logs_run_id_idx on public.agent_logs (run_id);
create index agent_logs_job_id_idx on public.agent_logs (job_id);

-- Grants and row level security. Revoking first removes the default TRUNCATE privilege, which
-- row level security does not cover

revoke all on table public.profiles, public.agent_runs, public.jobs, public.agent_logs
  from anon, authenticated;
grant select, insert, update, delete
  on table public.profiles, public.agent_runs, public.jobs, public.agent_logs
  to authenticated;

alter table public.profiles enable row level security;
alter table public.agent_runs enable row level security;
alter table public.jobs enable row level security;
alter table public.agent_logs enable row level security;

create policy "profiles_own_rows" on public.profiles
  for all to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create policy "agent_runs_own_rows" on public.agent_runs
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "jobs_own_rows" on public.jobs
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "agent_logs_own_rows" on public.agent_logs
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Profile rows

create function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function private.set_updated_at();

-- Security definer because the auth service that inserts users cannot write to public.profiles.
-- An error here blocks sign-up, so keep it to a single insert
create function private.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke execute on function private.create_profile_for_new_user() from public;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.create_profile_for_new_user();

-- Users who signed up before this table existed
insert into public.profiles (id, email, full_name)
select
  id,
  email,
  coalesce(raw_user_meta_data ->> 'full_name', raw_user_meta_data ->> 'name')
from auth.users
on conflict (id) do nothing;

-- Resume storage

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('resumes', 'resumes', false, 5242880, array['application/pdf']);

create policy "resumes_select_own" on storage.objects
  for select to authenticated
  using (bucket_id = 'resumes' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "resumes_insert_own" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'resumes' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "resumes_update_own" on storage.objects
  for update to authenticated
  using (bucket_id = 'resumes' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'resumes' and (storage.foldername(name))[1] = (select auth.uid())::text);
