-- ByteZen Recruitment Portal schema
-- Run this in the Supabase SQL editor.

create extension if not exists "pgcrypto";

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  application_id text not null unique,
  full_name text not null,
  email text not null,
  phone text not null,
  course text not null,
  year text not null,
  section text not null,
  roll_number text not null,
  linkedin_url text,
  portfolio_url text,
  tech_department text not null,
  nontech_department text not null,
  skills text[] not null default '{}',
  previous_projects text not null,
  society_experience text not null,
  internship_experience text not null,
  achievements text not null,
  portfolio_links text,
  why_bytezen text not null,
  contribution text not null,
  proud_project text not null,
  learning_goals text not null,
  creative_answer text,
  application_status text not null default 'New',
  created_at timestamptz not null default now()
);

alter table public.applications enable row level security;

create policy "Applicants can insert applications"
on public.applications for insert
with check (true);

create policy "Admins can view all applications"
on public.applications for select
to authenticated
using (
  lower(coalesce(auth.jwt() ->> 'email', '')) = 'admin@bytezen.in'
);

create policy "Admins can update application status"
on public.applications for update
to authenticated
using (
  lower(coalesce(auth.jwt() ->> 'email', '')) = 'admin@bytezen.in'
)
with check (
  lower(coalesce(auth.jwt() ->> 'email', '')) = 'admin@bytezen.in'
);

-- Optional: helpful index for dashboard filtering.
create index if not exists applications_created_at_idx on public.applications (created_at desc);
create index if not exists applications_status_idx on public.applications (application_status);
create index if not exists applications_tech_department_idx on public.applications (tech_department);
create index if not exists applications_nontech_department_idx on public.applications (nontech_department);
