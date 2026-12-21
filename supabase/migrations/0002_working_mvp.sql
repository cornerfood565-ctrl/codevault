-- CodeVault working MVP: project metadata, first workspace, and private file storage.
alter table public.projects
  add column if not exists status text not null default 'Incomplete' check (status in ('Complete','Incomplete')),
  add column if not exists language text not null default 'Unknown',
  add column if not exists category text not null default 'Other',
  add column if not exists tags text[] not null default '{}',
  add column if not exists icon text not null default 'folder',
  add column if not exists cover_url text,
  add column if not exists is_pinned boolean not null default false,
  add column if not exists is_favorite boolean not null default false;

-- Provision a personal workspace whenever a new account is created.
create or replace function public.handle_new_codevault_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  new_org_id uuid;
  base_slug text;
begin
  insert into public.profiles(id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email,'@',1)))
  on conflict (id) do nothing;

  base_slug := 'workspace-' || substr(replace(new.id::text,'-',''),1,12);
  insert into public.organizations(name, slug, created_by)
  values (coalesce(new.raw_user_meta_data->>'display_name', 'My') || '''s workspace', base_slug, new.id)
  returning id into new_org_id;

  insert into public.memberships(organization_id,user_id,role)
  values (new_org_id,new.id,'owner')
  on conflict do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_codevault on auth.users;
create trigger on_auth_user_created_codevault
after insert on auth.users
for each row execute procedure public.handle_new_codevault_user();

-- Only owners, admins and developers may write project content.
create or replace function public.can_write_org(org_id uuid)
returns boolean language sql stable security definer set search_path = public
as $ select exists(select 1 from public.memberships m where m.organization_id = org_id and m.user_id = auth.uid() and m.role in ('owner','admin','developer')) $;

-- Allow project owners and organization editors to create and manage project metadata.
drop policy if exists "Organization developers create projects" on public.projects;
create policy "Workspace members create projects" on public.projects
for insert to authenticated
with check (created_by = auth.uid() and public.can_write_org(organization_id));

create policy "Project creators update projects" on public.projects
for update to authenticated
using (public.can_write_org(organization_id))
with check (public.can_write_org(organization_id));

create policy "Project creators delete projects" on public.projects
for delete to authenticated
using (public.can_write_org(organization_id));

create policy "Workspace members create versions" on public.project_versions
for insert to authenticated
with check (uploaded_by = auth.uid() and public.can_write_org((select p.organization_id from public.projects p where p.id = project_id)));

create policy "Workspace members create file records" on public.files
for insert to authenticated
with check (exists (
  select 1 from public.project_versions v
  join public.projects p on p.id = v.project_id
  where v.id = version_id and public.can_write_org(p.organization_id)
));

create policy "Workspace members update latest version" on public.projects
for update to authenticated
using (public.is_org_member(organization_id))
with check (public.is_org_member(organization_id));

-- A private bucket: all object names start with project UUID/version UUID.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('codevault-projects','codevault-projects',false,104857600,null)
on conflict (id) do update set public=false, file_size_limit=104857600;

drop policy if exists "CodeVault members can read project objects" on storage.objects;
create policy "CodeVault members can read project objects" on storage.objects
for select to authenticated
using (
  bucket_id = 'codevault-projects'
  and public.can_view_project(((storage.foldername(name))[1])::uuid)
);

drop policy if exists "CodeVault members can upload project objects" on storage.objects;
create policy "CodeVault members can upload project objects" on storage.objects
for insert to authenticated
with check (
  bucket_id = 'codevault-projects'
  and public.can_write_org((
    select p.organization_id from public.projects p
    where p.id = ((storage.foldername(name))[1])::uuid
  ))
);

drop policy if exists "CodeVault members can delete project objects" on storage.objects;
create policy "CodeVault members can delete project objects" on storage.objects
for delete to authenticated
using (
  bucket_id = 'codevault-projects'
  and public.is_org_member((
    select p.organization_id from public.projects p
    where p.id = ((storage.foldername(name))[1])::uuid
  ))
);
