-- Invite-only access. Add approved addresses before users can sign up.
create table if not exists public.codevault_email_allowlist (
  email text primary key,
  access_role text not null default 'member' check (access_role in ('owner','member')),
  added_at timestamptz not null default now()
);
alter table public.codevault_email_allowlist enable row level security;

create or replace function public.is_codevault_owner()
returns boolean language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.codevault_email_allowlist a
    where lower(a.email)=lower(coalesce(auth.jwt()->>'email',''))
      and a.access_role='owner'
  );
$$;

create policy "Owners manage CodeVault allowlist" on public.codevault_email_allowlist
for all to authenticated
using (public.is_codevault_owner())
with check (public.is_codevault_owner());

create or replace function public.enforce_codevault_allowlist()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if not exists (
    select 1 from public.codevault_email_allowlist a
    where lower(a.email)=lower(coalesce(new.email,''))
  ) then
    raise exception 'This email address is not approved for CodeVault. Contact the workspace owner.';
  end if;
  return new;
end;
$$;

drop trigger if exists codevault_allowlist_before_signup on auth.users;
create trigger codevault_allowlist_before_signup
before insert on auth.users
for each row execute procedure public.enforce_codevault_allowlist();

-- BOOTSTRAP: replace this placeholder with the owner's exact email address, then run.
insert into public.codevault_email_allowlist(email,access_role)
values ('REPLACE-WITH-OWNER-EMAIL@example.com','owner')
on conflict (email) do update set access_role='owner';

grant select, insert, update, delete on public.codevault_email_allowlist to authenticated;
