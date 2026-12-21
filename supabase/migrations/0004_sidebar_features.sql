-- CodeVault sidebar support: soft-delete projects and record user activity.
alter table public.projects
  add column if not exists deleted_at timestamptz;

create index if not exists projects_org_deleted_idx
  on public.projects(organization_id, deleted_at);

drop policy if exists "Workspace members create activity" on public.activity_logs;
create policy "Workspace members create activity" on public.activity_logs
for insert to authenticated
with check (
  actor_id = auth.uid()
  and public.can_write_org(organization_id)
);
