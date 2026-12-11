-- Auth core: branches, staff users, their roles, the audit log and the access
-- rules. Adapted from CareHub's "users_regions_audit" migration: regions
-- became branches, and a person's role and branch moved to their own table so
-- that an HR user or a Branch Manager can work in several branches.
--
-- What this file sets up:
--   1. The "app" schema for helper functions, and the login the web app uses.
--   2. Four tables: staff_user, branch, user_branch_role and audit_log.
--   3. Helper functions that answer "who is asking, and what may they do?".
--   4. The access rules (Row Level Security) on each table.
--   5. Rules for a user's status and for which roles a person may hold.
--   6. The audit log, written automatically when a row changes.
--   7. Three functions the app calls: list_users, complete_my_setup and
--      record_audit_event.
--
-- The tests are in prisma/tests/auth_core.test.sql (npm run test:db).
-- Never edit this file after it has been applied. Add a new migration instead.

-- ---------------------------------------------------------------------------
-- 1. The app schema and the web app's login
-- ---------------------------------------------------------------------------

create schema if not exists app;
revoke all on schema app from public;
grant usage on schema app to authenticated;

-- The web app connects to the database as "staffhub_app". On its own this
-- login can do nothing: it owns no table and has no rights. Its only power is
-- to become "authenticated", the role that every access rule below is written
-- for. withUser() (src/lib/db/with-user.ts) does that at the start of each
-- request, after saying who the signed-in person is.
--
-- It has no password here. Zak sets one by hand, so it is never in git.
do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'staffhub_app') then
    create role staffhub_app with login noinherit nocreatedb nocreaterole nobypassrls;
  end if;
end
$$;
grant authenticated to staffhub_app;

-- ---------------------------------------------------------------------------
-- 2. The tables
-- ---------------------------------------------------------------------------

-- A new role later is one "alter type ... add value", with no change to rows.
create type public.staff_role as enum ('HR', 'BRANCH_MANAGER', 'ADMIN');
create type public.staff_user_status as enum ('INVITED', 'ACTIVE', 'DEACTIVATED');
create type public.audit_actor_type as enum ('STAFF', 'APPLICANT_LINK', 'WORKER_JOB');

-- One row for each person who can sign in. Supabase Auth keeps the password
-- and the authenticator app. This table keeps who the person is in StaffHub
-- and whether their account is switched on. Their role and branches are in
-- user_branch_role.
create table public.staff_user (
  -- The same id as the person's sign-in in Supabase Auth. A sign-in that has
  -- a row here cannot be deleted, so an account is never removed by accident.
  id uuid primary key references auth.users (id),
  full_name text not null check (char_length(btrim(full_name)) between 2 and 80),
  email text not null,
  status public.staff_user_status not null default 'INVITED',
  invited_by uuid references public.staff_user (id),
  invited_at timestamptz not null default now(),
  -- When the person finished setting up their authenticator app for the first
  -- time. Empty until then.
  setup_completed_at timestamptz,
  created_at timestamptz not null default now(),
  created_by uuid references public.staff_user (id),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.staff_user (id),
  -- Soft delete: a row is never removed, only marked.
  deleted_at timestamptz,
  deleted_by uuid references public.staff_user (id)
);

create unique index staff_user_email_is_unique
  on public.staff_user (lower(email)) where deleted_at is null;

-- One office of Primeway. Every worker record will belong to one branch.
--
-- "active" is the switch an Admin uses to close a branch and to bring it
-- back. A branch that is switched off gives no access to the HR users and
-- Branch Managers assigned to it (a person who also works in another branch
-- keeps that one). Nothing is removed: the assignments stay, so switching the
-- branch back on gives everyone their access back.
create table public.branch (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 60),
  -- A short code for lists and exports, such as 'NLDN'.
  code text not null check (code ~ '^[A-Z0-9]{2,12}$'),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid references public.staff_user (id),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.staff_user (id),
  deleted_at timestamptz,
  deleted_by uuid references public.staff_user (id)
);

-- "North London" and "north london" count as the same name.
create unique index branch_name_is_unique
  on public.branch (lower(btrim(name))) where deleted_at is null;
create unique index branch_code_is_unique
  on public.branch (code) where deleted_at is null;

-- Which role a person holds, and in which branch.
--   - An Admin has one row with no branch: they work across every branch.
--   - A Branch Manager has one row for each branch they manage.
--   - An HR user has one row for each branch they work in.
-- A person holds one kind of role: see guard_one_kind_of_role in section 5.
create table public.user_branch_role (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.staff_user (id),
  branch_id uuid references public.branch (id),
  role public.staff_role not null,
  created_at timestamptz not null default now(),
  created_by uuid references public.staff_user (id),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.staff_user (id),
  deleted_at timestamptz,
  deleted_by uuid references public.staff_user (id),
  constraint only_admins_have_no_branch
    check ((role = 'ADMIN') = (branch_id is null))
);

-- A person cannot hold the same branch twice.
create unique index user_branch_role_one_row_per_branch
  on public.user_branch_role (user_id, branch_id)
  where deleted_at is null and branch_id is not null;
-- One Admin row per person at most.
create unique index user_branch_role_one_admin_row
  on public.user_branch_role (user_id)
  where deleted_at is null and role = 'ADMIN';
create index user_branch_role_branch_id on public.user_branch_role (branch_id);

-- Who did what, and when. Rows are only ever added: see section 6.
create table public.audit_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  -- The person who did it. Empty when the system did it. Not a foreign key:
  -- the log must stand on its own whatever happens to other tables.
  actor_user_id uuid,
  actor_type public.audit_actor_type not null default 'STAFF',
  -- The branch it belongs to. Empty when it is not about one branch.
  branch_id uuid,
  -- The address the request came from, when the app knows it.
  ip inet,
  -- 'INSERT', 'UPDATE', 'SOFT_DELETE' or 'DELETE' for a row change, or an
  -- event name such as 'MFA_RESET'.
  action text not null,
  -- The table and row that changed. For an event about a user, the table is
  -- 'staff_user' and the row is that user.
  table_name text,
  row_id uuid,
  -- The row before and after, as JSON.
  old jsonb,
  new jsonb
);

create index audit_log_branch_and_time on public.audit_log (branch_id, at desc);
create index audit_log_row on public.audit_log (table_name, row_id);

alter table public.staff_user enable row level security;
alter table public.branch enable row level security;
alter table public.user_branch_role enable row level security;
alter table public.audit_log enable row level security;

-- Supabase gives every role full rights on a new table. Take them away, then
-- give back only what is needed. The access rules below then decide which
-- rows each person may touch. Nobody is given the right to delete.
-- That includes service_role, the role behind the Supabase secret key: the
-- web app uses that key for Supabase Auth only, never for these tables.
revoke all on table
  public.staff_user, public.branch, public.user_branch_role, public.audit_log
  from public, anon, authenticated, service_role;
revoke all on all sequences in schema public
  from public, anon, authenticated, service_role;

-- Prisma's own list of applied migrations. No app role may touch it.
do $$
begin
  if to_regclass('public._prisma_migrations') is not null then
    revoke all on table public._prisma_migrations
      from public, anon, authenticated, service_role;
  end if;
end
$$;

-- From now on a new table, sequence or function in "public" starts with no
-- rights for these roles, so a later migration that forgets its own "revoke"
-- is still closed.
alter default privileges for role postgres in schema public
  revoke all on tables from anon, authenticated, service_role;
alter default privileges for role postgres in schema public
  revoke all on sequences from anon, authenticated, service_role;
alter default privileges for role postgres in schema public
  revoke all on functions from public, anon, authenticated, service_role;

grant select on public.staff_user to authenticated;
grant insert (id, full_name, email, invited_by) on public.staff_user to authenticated;
-- No right to change an email address: that waits for user management.
grant update (full_name, status) on public.staff_user to authenticated;

grant select on public.branch to authenticated;
grant insert (name, code) on public.branch to authenticated;
grant update (name, code, active) on public.branch to authenticated;

grant select on public.user_branch_role to authenticated;
grant insert (user_id, branch_id, role) on public.user_branch_role to authenticated;
-- No right to change or remove a role row yet. An Admin adds a person to
-- another branch by adding a row (G15). Taking a person out of a branch waits
-- for user management (TBC: G24).

grant select on public.audit_log to authenticated;

-- ---------------------------------------------------------------------------
-- 3. Helper functions
-- ---------------------------------------------------------------------------
-- Each one runs with the rights of the database owner ("security definer"),
-- so it can read the tables whatever the asker's own rights are, and each one
-- pins its search path so nobody can trick it into reading another table.

create function app.current_user_id()
returns uuid
language sql
stable
set search_path = ''
as $$
  select auth.uid()
$$;

-- The branch the person is working in right now. withUser() sets it for each
-- request. Empty when no branch has been chosen.
create function app.current_branch_id()
returns uuid
language sql
stable
set search_path = ''
as $$
  select nullif(current_setting('app.branch_id', true), '')::uuid
$$;

-- True only when ALL of these are true:
--   - the person has passed two-step verification (the token says "aal2"),
--   - they have a staff_user row that is not deleted,
--   - their account is active.
-- Every other rule is built on this one, so a person who fails any of the
-- three can reach nothing.
create function app.is_active_user()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.staff_user u
    where u.id = (select auth.uid())
      and u.status = 'ACTIVE'
      and u.deleted_at is null
      and coalesce((select auth.jwt()) ->> 'aal', '') = 'aal2'
  )
$$;

create function app.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select app.is_active_user() and exists (
    select 1
    from public.user_branch_role r
    where r.user_id = (select auth.uid())
      and r.role = 'ADMIN'
      and r.deleted_at is null
  )
$$;

-- Whether the person is the Branch Manager of this branch. A Branch Manager
-- can manage several branches. A branch that is switched off or deleted does
-- not count.
create function app.manages_branch(target_branch_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select target_branch_id is not null
    and app.is_active_user()
    and exists (
      select 1
      from public.user_branch_role r
      join public.branch b on b.id = r.branch_id
      where r.user_id = (select auth.uid())
        and r.branch_id = target_branch_id
        and r.role = 'BRANCH_MANAGER'
        and r.deleted_at is null
        and b.active
        and b.deleted_at is null
    )
$$;

-- Whether the person is the Branch Manager of at least one open branch.
create function app.is_branch_manager()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select app.is_active_user() and exists (
    select 1
    from public.user_branch_role r
    join public.branch b on b.id = r.branch_id
    where r.user_id = (select auth.uid())
      and r.role = 'BRANCH_MANAGER'
      and r.deleted_at is null
      and b.active
      and b.deleted_at is null
  )
$$;

-- THE BRANCH RULE. Every later table that holds worker data uses it:
--
--   using (branch_id = app.current_branch_id()
--          and app.has_branch_access(branch_id)
--          and deleted_at is null)
--
-- An Admin can access every branch, including one that is switched off, so
-- that they can switch it back on. Anyone else can access only the branches
-- they are assigned to, and only while the branch is switched on. Because
-- this looks at the assignments and not at app.branch_id, a made-up
-- app.branch_id gets nothing.
create function app.has_branch_access(target_branch_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when target_branch_id is null then false
    when not app.is_active_user() then false
    when app.is_admin() then true
    else exists (
      select 1
      from public.user_branch_role r
      join public.branch b on b.id = r.branch_id
      where r.user_id = (select auth.uid())
        and r.branch_id = target_branch_id
        and r.deleted_at is null
        -- An assignment to a branch that is switched off or deleted opens
        -- nothing.
        and b.active
        and b.deleted_at is null
    )
  end
$$;

-- Whether the person holds one of these roles in the branch they are working
-- in right now. An Admin holds 'ADMIN' in every branch.
create function app.has_role(roles text[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when not app.is_active_user() then false
    when app.is_admin() then 'ADMIN' = any (roles)
    else exists (
      select 1
      from public.user_branch_role r
      join public.branch b on b.id = r.branch_id
      where r.user_id = (select auth.uid())
        and r.branch_id = app.current_branch_id()
        and r.role::text = any (roles)
        and r.deleted_at is null
        and b.active
        and b.deleted_at is null
    )
  end
$$;

-- Whether a person holds any role yet. It is a function, and not a lookup
-- written inside an access rule, because a lookup inside a rule only sees
-- the role rows the asker may read, and would wrongly answer "none".
create function app.has_any_role(target_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select app.is_active_user() and exists (
    select 1
    from public.user_branch_role r
    where r.user_id = target_id
      and r.deleted_at is null
  )
$$;

-- Whether the signed-in person may see one user.
--   - An Admin sees everyone.
--   - A Branch Manager sees the people in the branches they manage, and a
--     person they invited who has no role yet. Once the person has a role,
--     only the branch decides: an invite gives no lasting right to see them.
--   - Everyone sees themselves.
create function app.can_see_user(target_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when not app.is_active_user() then false
    when target_id = (select auth.uid()) then true
    when app.is_admin() then true
    when app.is_branch_manager() then
      exists (
        select 1
        from public.user_branch_role r
        where r.user_id = target_id
          and app.manages_branch(r.branch_id)
          and r.deleted_at is null
      )
      or (
        exists (
          select 1
          from public.staff_user u
          where u.id = target_id
            and u.invited_by = (select auth.uid())
        )
        and not exists (
          select 1
          from public.user_branch_role r
          where r.user_id = target_id
            and r.deleted_at is null
        )
      )
    else false
  end
$$;

-- Whether the signed-in person may change one user (ADR-027).
--   - Nobody may change their own account. This stops a person promoting
--     themselves, and stops the last Admin locking everyone out.
--   - An Admin manages everyone else.
--   - A Branch Manager manages a person only when every role that person
--     holds is HR, and one of them is in a branch the manager manages. An HR
--     user who also works in another branch still counts.
create function app.can_manage_user(target_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when not app.is_active_user() then false
    when target_id = (select auth.uid()) then false
    when app.is_admin() then true
    when app.is_branch_manager() then
      exists (
        select 1
        from public.user_branch_role r
        where r.user_id = target_id
          and r.role = 'HR'
          and app.manages_branch(r.branch_id)
          and r.deleted_at is null
      )
      and not exists (
        select 1
        from public.user_branch_role r
        where r.user_id = target_id
          and r.role <> 'HR'
          and r.deleted_at is null
      )
    else false
  end
$$;

-- Whether the signed-in person may give one role row to one user.
--   - Nobody gives themselves a role.
--   - An Admin gives any role to anyone else. That is also how an HR user or
--     a Branch Manager gets another branch (G15: Admin only).
--   - A Branch Manager gives only HR, only in the branch they are working in
--     right now (which they must manage), and only to a person they have just
--     invited who has no role yet. So a manager gives a new person one branch;
--     any further branch is for an Admin.
create function app.can_give_role(
  target_id uuid,
  target_role public.staff_role,
  target_branch_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when not app.is_active_user() then false
    when target_id = (select auth.uid()) then false
    when app.is_admin() then true
    when app.is_branch_manager() then
      target_role = 'HR'
      and app.manages_branch(target_branch_id)
      and target_branch_id = app.current_branch_id()
      and exists (
        select 1
        from public.staff_user u
        where u.id = target_id
          and u.invited_by = (select auth.uid())
          and u.status = 'INVITED'
          and u.deleted_at is null
      )
      and not exists (
        select 1
        from public.user_branch_role r
        where r.user_id = target_id
          and r.deleted_at is null
      )
    else false
  end
$$;

-- The branch a change to a user is filed under in the audit log. A user
-- belongs to no single branch, so it depends on who made the change:
--   - an Admin: no branch, so only Admins read it;
--   - a Branch Manager: a branch they manage that the user works in. The
--     branch the manager is working in comes first; otherwise another one
--     they share. It is never a branch the user does not work in, or that
--     branch's other managers could read about a person who is not theirs.
--   - a person with no role yet (just invited): the branch the manager is
--     working in. Their role row must go in that same branch: can_give_role.
create function app.audit_branch_for_user_change(target_id uuid)
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when app.is_admin() then null
    when exists (
      select 1
      from public.user_branch_role theirs
      where theirs.user_id = target_id
        and theirs.deleted_at is null
    ) then (
      select theirs.branch_id
      from public.user_branch_role theirs
      where theirs.user_id = target_id
        and theirs.deleted_at is null
        and app.manages_branch(theirs.branch_id)
      order by
        (theirs.branch_id = app.current_branch_id()) desc,
        theirs.branch_id
      limit 1
    )
    when app.manages_branch(app.current_branch_id()) then app.current_branch_id()
    else null
  end
$$;

-- ---------------------------------------------------------------------------
-- 4. The access rules
-- ---------------------------------------------------------------------------

-- The second half reads the row's own invited_by. It is needed at the moment
-- of inviting: the app adds the row and asks for it back in one statement,
-- and the database checks this rule before the new row can be looked up.
create policy "People can read the users they may see"
  on public.staff_user for select to authenticated
  using (
    deleted_at is null
    and (
      app.can_see_user(id)
      or (
        invited_by = (select auth.uid())
        and app.is_branch_manager()
        and not app.has_any_role(id)
      )
    )
  );

-- An Admin or a Branch Manager may add a user. What the new person can do is
-- decided by their role row, which has its own rule below.
create policy "Admins and Branch Managers can invite users"
  on public.staff_user for insert to authenticated
  with check (
    id <> (select auth.uid())
    and invited_by = (select auth.uid())
    and (app.is_admin() or app.is_branch_manager())
  );

-- Checked twice: on the row as it was, and on the row as it would become.
create policy "People can change the users they manage"
  on public.staff_user for update to authenticated
  using (deleted_at is null and app.can_manage_user(id))
  with check (deleted_at is null and app.can_manage_user(id));

create policy "People can read the branches they work in"
  on public.branch for select to authenticated
  using (deleted_at is null and app.has_branch_access(id));

create policy "Admins can add branches"
  on public.branch for insert to authenticated
  with check (app.is_admin());

create policy "Admins can change branches"
  on public.branch for update to authenticated
  using (deleted_at is null and app.is_admin())
  with check (deleted_at is null and app.is_admin());

create policy "People can read the roles of users they may see"
  on public.user_branch_role for select to authenticated
  using (deleted_at is null and app.can_see_user(user_id));

create policy "People can give the roles they are allowed to give"
  on public.user_branch_role for insert to authenticated
  with check (app.can_give_role(user_id, role, branch_id));

create policy "Admins and Branch Managers can read the audit log"
  on public.audit_log for select to authenticated
  using (
    app.is_admin()
    or (
      branch_id is not null
      and app.manages_branch(branch_id)
    )
  );

-- There are no "delete" rules, and no right to delete was given above, so
-- nobody can delete a user, a branch, a role or an audit entry.

-- ---------------------------------------------------------------------------
-- 5. Rules for a user's status and roles
-- ---------------------------------------------------------------------------

-- Runs before every change to a staff_user row.
--   - Anyone's account can be deactivated.
--   - A reactivated account goes back to what it was: ACTIVE if the person
--     had finished setup, INVITED if they had not.
--   - INVITED only becomes ACTIVE when the person finishes setup.
--     complete_my_setup() below is the only thing that does that.
create function app.guard_staff_user_change()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  new.updated_by := (select auth.uid());

  if new.status is distinct from old.status then
    if new.status = 'DEACTIVATED' then
      return new;
    end if;

    if old.status = 'DEACTIVATED' then
      if old.setup_completed_at is null then
        new.status := 'INVITED';
      else
        new.status := 'ACTIVE';
      end if;
      return new;
    end if;

    if old.status = 'INVITED' and new.status = 'ACTIVE'
       and new.setup_completed_at is not null then
      return new;
    end if;

    raise exception 'A user status cannot change from % to %', old.status, new.status;
  end if;

  return new;
end
$$;

create trigger guard_staff_user_change
  before update on public.staff_user
  for each row execute function app.guard_staff_user_change();

-- The last active Admin cannot be switched off (ADR-027). With no Admin,
-- nobody could invite or manage users, and only a repair by hand in the
-- database would bring one back.
create function app.guard_last_admin()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Only when an active account stops being active.
  if old.status <> 'ACTIVE' or old.deleted_at is not null then
    return new;
  end if;
  if new.status = 'ACTIVE' and new.deleted_at is null then
    return new;
  end if;

  -- Is this person an Admin at all?
  if not exists (
    select 1 from public.user_branch_role r
    where r.user_id = old.id and r.role = 'ADMIN' and r.deleted_at is null
  ) then
    return new;
  end if;

  -- Two Admins switching each other off at the same moment must take turns,
  -- or both checks below would pass.
  perform pg_advisory_xact_lock(hashtext('staffhub.last_admin'));

  if not exists (
    select 1
    from public.staff_user u
    join public.user_branch_role r on r.user_id = u.id
    where u.id <> old.id
      and u.status = 'ACTIVE'
      and u.deleted_at is null
      and r.role = 'ADMIN'
      and r.deleted_at is null
  ) then
    raise exception 'The last active Admin cannot be deactivated';
  end if;

  return new;
end
$$;

create trigger guard_last_admin
  before update on public.staff_user
  for each row execute function app.guard_last_admin();

-- Fills in who added a row.
create function app.set_created_by()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.created_by := (select auth.uid());
  new.updated_by := (select auth.uid());
  return new;
end
$$;

-- Fills in who changed a row, and when.
create function app.touch_updated()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  new.updated_by := (select auth.uid());
  return new;
end
$$;

create trigger set_staff_user_created_by
  before insert on public.staff_user
  for each row execute function app.set_created_by();
create trigger set_branch_created_by
  before insert on public.branch
  for each row execute function app.set_created_by();
create trigger touch_branch_updated
  before update on public.branch
  for each row execute function app.touch_updated();
create trigger set_user_branch_role_created_by
  before insert on public.user_branch_role
  for each row execute function app.set_created_by();
create trigger touch_user_branch_role_updated
  before update on public.user_branch_role
  for each row execute function app.touch_updated();

-- A person holds one kind of role. They cannot be HR in one branch and a
-- Branch Manager or an Admin as well (G21). An HR user or a Branch Manager
-- may hold that one role in several branches.
create function app.guard_one_kind_of_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Two role rows for one person added at the same moment must take turns,
  -- or both could pass the check below.
  perform pg_advisory_xact_lock(hashtext('staffhub.roles.' || new.user_id::text));

  if new.deleted_at is null and exists (
    select 1
    from public.user_branch_role r
    where r.user_id = new.user_id
      and r.id <> new.id
      and r.role <> new.role
      and r.deleted_at is null
  ) then
    raise exception 'A person can hold only one kind of role';
  end if;
  return new;
end
$$;

create trigger guard_one_kind_of_role
  before insert or update on public.user_branch_role
  for each row execute function app.guard_one_kind_of_role();

-- ---------------------------------------------------------------------------
-- 6. The audit log
-- ---------------------------------------------------------------------------

-- Runs after a row is added or changed, in the same transaction. So a change
-- can never be saved without its audit entry. It works for any table that has
-- an "id" column.
create function app.audit_row()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  old_row jsonb := null;
  new_row jsonb := null;
  event_action text := tg_op;
  event_branch_id uuid;
begin
  if tg_op <> 'INSERT' then
    old_row := to_jsonb(old);
  end if;
  if tg_op <> 'DELETE' then
    new_row := to_jsonb(new);
  end if;

  -- A soft delete is an update that fills in deleted_at.
  if tg_op = 'UPDATE'
     and (old_row ->> 'deleted_at') is null
     and (new_row ->> 'deleted_at') is not null then
    event_action := 'SOFT_DELETE';
  end if;

  -- The branch the row belongs to. For the branch table that is the row
  -- itself. A user belongs to no single branch, so a change to a user is
  -- filed under a branch only when a Branch Manager made it: see
  -- audit_branch_for_user_change. A change an Admin made to a user is for
  -- Admins to read. A role row is filed under its own branch, and an Admin
  -- role row (no branch) under none. Any other row with no branch is filed
  -- under the branch the person is working in.
  if tg_table_name = 'branch' then
    event_branch_id := (coalesce(new_row, old_row) ->> 'id')::uuid;
  elsif tg_table_name = 'staff_user' then
    event_branch_id := app.audit_branch_for_user_change(
      (coalesce(new_row, old_row) ->> 'id')::uuid
    );
  elsif tg_table_name = 'user_branch_role' then
    event_branch_id := (coalesce(new_row, old_row) ->> 'branch_id')::uuid;
  else
    event_branch_id := coalesce(
      (coalesce(new_row, old_row) ->> 'branch_id')::uuid,
      app.current_branch_id()
    );
  end if;

  insert into public.audit_log
    (actor_user_id, actor_type, branch_id, ip, action, table_name, row_id, old, new)
  values (
    (select auth.uid()),
    'STAFF',
    event_branch_id,
    nullif(current_setting('app.client_ip', true), '')::inet,
    event_action,
    tg_table_name,
    (coalesce(new_row, old_row) ->> 'id')::uuid,
    old_row,
    new_row
  );

  return coalesce(new, old);
end
$$;

create trigger audit_staff_user
  after insert or update or delete on public.staff_user
  for each row execute function app.audit_row();
create trigger audit_branch
  after insert or update or delete on public.branch
  for each row execute function app.audit_row();
create trigger audit_user_branch_role
  after insert or update or delete on public.user_branch_role
  for each row execute function app.audit_row();

-- The audit log can only be added to. Nobody can change or delete an entry:
-- not a signed-in person (no right was given above), and not the server's own
-- key either (its rights are taken away here, and the triggers refuse anyway).
revoke update, delete, truncate on public.audit_log from service_role;

create function app.refuse_audit_change()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'The audit log can only be added to';
end
$$;

create trigger audit_log_is_add_only
  before update or delete on public.audit_log
  for each row execute function app.refuse_audit_change();

create trigger audit_log_cannot_be_emptied
  before truncate on public.audit_log
  for each statement execute function app.refuse_audit_change();

-- ---------------------------------------------------------------------------
-- 7. Functions the app calls
-- ---------------------------------------------------------------------------

-- The users the signed-in person may see, with their roles and branches, and
-- two facts that live in Supabase Auth: when each last signed in, and whether
-- they have an authenticator app. It uses the same rule as the staff_user
-- table.
create function app.list_users()
returns table (
  id uuid,
  full_name text,
  email text,
  status public.staff_user_status,
  role public.staff_role,
  -- [{ "id": ..., "name": ..., "code": ..., "active": ... }], empty for an
  -- Admin.
  branches jsonb,
  invited_at timestamptz,
  invited_by_name text,
  setup_completed_at timestamptz,
  last_sign_in_at timestamptz,
  has_two_step boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    u.id,
    u.full_name,
    u.email,
    u.status,
    (
      select r.role
      from public.user_branch_role r
      where r.user_id = u.id and r.deleted_at is null
      limit 1
    ),
    coalesce(
      (
        select jsonb_agg(
          jsonb_build_object(
            'id', b.id, 'name', b.name, 'code', b.code, 'active', b.active
          )
          order by b.name
        )
        from public.user_branch_role r
        join public.branch b on b.id = r.branch_id
        where r.user_id = u.id and r.deleted_at is null
          -- Only the branches the asker works in themselves.
          and app.has_branch_access(b.id)
      ),
      '[]'::jsonb
    ),
    u.invited_at,
    -- The inviter's name, only when the asker may see the inviter.
    case when app.can_see_user(u.invited_by) then inviter.full_name end,
    u.setup_completed_at,
    a.last_sign_in_at,
    exists (
      select 1 from auth.mfa_factors f
      where f.user_id = u.id and f.status = 'verified'
    )
  from public.staff_user u
  join auth.users a on a.id = u.id
  left join public.staff_user inviter on inviter.id = u.invited_by
  where u.deleted_at is null
    and app.can_see_user(u.id)
  order by u.full_name
$$;

-- Called by an invited person when they finish setting up their
-- authenticator app. It makes their own account active, and only if they
-- have just proved the app works: the token says "aal2" and Supabase holds a
-- verified app for them.
create function app.complete_my_setup()
returns void
language sql
security definer
set search_path = ''
as $$
  update public.staff_user
  set status = 'ACTIVE', setup_completed_at = now()
  where id = (select auth.uid())
    and status = 'INVITED'
    and deleted_at is null
    and coalesce((select auth.jwt()) ->> 'aal', '') = 'aal2'
    and exists (
      select 1 from auth.mfa_factors f
      where f.user_id = (select auth.uid()) and f.status = 'verified'
    )
$$;

-- For events that change no table row, such as resetting a person's two-step
-- verification. The actor is always the signed-in person: it is read from
-- their session, never passed in, so nobody can log an event in another
-- person's name. Only named events are accepted.
create function app.record_audit_event(
  p_action text,
  p_target_user_id uuid,
  p_branch_id uuid default null,
  p_details jsonb default '{}'::jsonb
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not app.is_active_user() then
    raise exception 'Only an active, fully signed-in user can record an event';
  end if;

  if p_action not in (
    'USER_INVITED', 'INVITE_RESENT', 'MFA_RESET',
    'USER_DEACTIVATED', 'USER_REACTIVATED'
  ) then
    raise exception 'Unknown audit event: %', p_action;
  end if;

  -- Only about a user the person manages. So an HR user can record nothing,
  -- and nobody can write a false event about a stranger.
  if not app.can_manage_user(p_target_user_id) then
    raise exception 'You do not manage this user';
  end if;

  -- Only for a branch the person works in.
  if coalesce(p_branch_id, app.current_branch_id()) is not null
     and not app.has_branch_access(coalesce(p_branch_id, app.current_branch_id())) then
    raise exception 'You have no access to that branch';
  end if;

  -- A Branch Manager files an event only under a branch they manage that the
  -- user works in. Otherwise an event about a person of branch A could be
  -- filed under branch B, hidden from A and shown to B.
  if not app.is_admin() and (
    not app.manages_branch(coalesce(p_branch_id, app.current_branch_id()))
    or not exists (
      select 1
      from public.user_branch_role r
      where r.user_id = p_target_user_id
        and r.branch_id = coalesce(p_branch_id, app.current_branch_id())
        and r.deleted_at is null
    )
  ) then
    raise exception 'That user does not work in that branch';
  end if;

  if pg_column_size(coalesce(p_details, '{}'::jsonb)) > 4000 then
    raise exception 'The details of an audit event are too long';
  end if;

  insert into public.audit_log
    (actor_user_id, actor_type, branch_id, ip, action, table_name, row_id, new)
  values (
    (select auth.uid()),
    'STAFF',
    coalesce(p_branch_id, app.current_branch_id()),
    nullif(current_setting('app.client_ip', true), '')::inet,
    p_action,
    'staff_user',
    p_target_user_id,
    coalesce(p_details, '{}'::jsonb)
  );
end
$$;

-- Postgres lets every role run a new function. Take that away, then give
-- back, by name, only the functions the access rules and the app call. The
-- trigger functions are not in this list: a trigger still fires, but nobody
-- can attach one of them to a table of their own.
revoke execute on all functions in schema app from public, anon, authenticated;

grant execute on function
  app.current_user_id(),
  app.current_branch_id(),
  app.is_active_user(),
  app.is_admin(),
  app.manages_branch(uuid),
  app.is_branch_manager(),
  app.has_branch_access(uuid),
  app.has_role(text[]),
  app.has_any_role(uuid),
  app.can_see_user(uuid),
  app.can_manage_user(uuid),
  app.can_give_role(uuid, public.staff_role, uuid),
  app.list_users(),
  app.complete_my_setup(),
  app.record_audit_event(text, uuid, uuid, jsonb)
  to authenticated;
