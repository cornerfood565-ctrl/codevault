-- Developer profile editing and private login activity.
alter table public.profiles
  add column if not exists last_login_at timestamptz;

drop policy if exists "Users create own profile" on public.profiles;
create policy "Users create own profile"
  on public.profiles for insert to authenticated
  with check (id = auth.uid());

create table if not exists public.developer_login_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  logged_in_at timestamptz not null default now()
);

create index if not exists developer_login_events_user_time_idx
  on public.developer_login_events(user_id, logged_in_at desc);

alter table public.developer_login_events enable row level security;

drop policy if exists "Users view own login events" on public.developer_login_events;
create policy "Users view own login events"
  on public.developer_login_events for select to authenticated
  using (user_id = auth.uid());

drop policy if exists "Users record own login events" on public.developer_login_events;
create policy "Users record own login events"
  on public.developer_login_events for insert to authenticated
  with check (user_id = auth.uid());
