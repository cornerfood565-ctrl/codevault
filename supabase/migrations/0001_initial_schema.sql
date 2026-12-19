-- CodeVault initial schema. Apply in Supabase SQL editor or with Supabase CLI.
create extension if not exists pgcrypto;

create type public.project_visibility as enum ('private','public');
create type public.organization_role as enum ('owner','admin','developer','viewer');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now()
);

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table public.memberships (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.organization_role not null default 'developer',
  created_at timestamptz not null default now(),
  primary key (organization_id,user_id)
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  slug text not null,
  description text not null default '',
  visibility public.project_visibility not null default 'private',
  created_by uuid not null references auth.users(id),
  latest_version_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id,slug)
);

create table public.project_members (
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.organization_role not null default 'viewer',
  created_at timestamptz not null default now(),
  primary key (project_id,user_id)
);

create table public.project_versions (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  version_number integer not null check (version_number > 0),
  original_archive_path text,
  description text not null default '',
  uploaded_by uuid not null references auth.users(id),
  total_bytes bigint not null default 0 check (total_bytes >= 0),
  file_count integer not null default 0 check (file_count >= 0),
  created_at timestamptz not null default now(),
  unique(project_id,version_number)
);

alter table public.projects add constraint projects_latest_version_fk foreign key (latest_version_id) references public.project_versions(id) on delete set null;

create table public.files (
  id uuid primary key default gen_random_uuid(),
  version_id uuid not null references public.project_versions(id) on delete cascade,
  parent_id uuid references public.files(id) on delete cascade,
  path text not null,
  name text not null,
  is_directory boolean not null default false,
  content_type text,
  byte_size bigint not null default 0 check (byte_size >= 0),
  storage_path text,
  sha256 text,
  created_at timestamptz not null default now(),
  unique(version_id,path)
);

create table public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index memberships_user_idx on public.memberships(user_id);
create index projects_org_idx on public.projects(organization_id);
create index versions_project_idx on public.project_versions(project_id,version_number desc);
create index files_version_path_idx on public.files(version_id,path);
create index activity_org_created_idx on public.activity_logs(organization_id,created_at desc);

create or replace function public.is_org_member(org_id uuid)
returns boolean language sql stable security definer set search_path = public
as $$ select exists(select 1 from public.memberships m where m.organization_id = org_id and m.user_id = auth.uid()) $$;

create or replace function public.can_view_project(pid uuid)
returns boolean language sql stable security definer set search_path = public
as $$ select exists(
  select 1 from public.projects p
  where p.id = pid and (p.visibility = 'public' or p.created_by = auth.uid()
    or exists(select 1 from public.project_members pm where pm.project_id = p.id and pm.user_id = auth.uid())
    or public.is_org_member(p.organization_id))
) $$;

alter table public.profiles enable row level security;
alter table public.organizations enable row level security;
alter table public.memberships enable row level security;
alter table public.projects enable row level security;
alter table public.project_members enable row level security;
alter table public.project_versions enable row level security;
alter table public.files enable row level security;
alter table public.activity_logs enable row level security;

create policy "Profiles visible to authenticated users" on public.profiles for select to authenticated using (true);
create policy "Users update own profile" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy "Members can view organizations" on public.organizations for select to authenticated using (public.is_org_member(id));
create policy "Authenticated users create organizations" on public.organizations for insert to authenticated with check (created_by = auth.uid());
create policy "Members can view memberships" on public.memberships for select to authenticated using (public.is_org_member(organization_id));
create policy "Users can view accessible projects" on public.projects for select using (visibility = 'public' or created_by = auth.uid() or public.is_org_member(organization_id) or exists(select 1 from public.project_members pm where pm.project_id = id and pm.user_id = auth.uid()));
create policy "Organization developers create projects" on public.projects for insert to authenticated with check (created_by = auth.uid() and public.is_org_member(organization_id));
create policy "Project members view project memberships" on public.project_members for select to authenticated using (public.can_view_project(project_id));
create policy "Authorized users view versions" on public.project_versions for select to authenticated using (public.can_view_project(project_id));
create policy "Authorized users view files" on public.files for select to authenticated using (exists(select 1 from public.project_versions v where v.id = version_id and public.can_view_project(v.project_id)));
create policy "Organization members view activity" on public.activity_logs for select to authenticated using (public.is_org_member(organization_id));

-- Writes for versions/files should be performed by a trusted server-side workflow
-- after validating membership, archive safety, quotas and storage paths. Do not add
-- broad client-side INSERT/UPDATE policies for these tables.
