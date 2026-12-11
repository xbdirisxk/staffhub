-- Tests for the access rules in the auth_core migration.
--
-- Run them with:  npm run test:db
--
-- Everything happens inside one transaction that is rolled back at the end,
-- so no test data stays in the database. Each test "signs in" as a made-up
-- person and checks what the database lets them read and change.
-- The first check that fails stops the run with the text "FAILED: ...".

begin;

-- ---------------------------------------------------------------------------
-- Helpers. They live in a schema that is rolled back with everything else.
-- ---------------------------------------------------------------------------

create schema test_helpers;
grant usage on schema test_helpers to authenticated;

-- Stops the run when the check failed.
create function test_helpers.check(description text, passed boolean)
returns void
language plpgsql
as $$
begin
  if passed is not true then
    raise exception 'FAILED: %', description;
  end if;
end
$$;

-- Becomes the given person, working in the given branch. The level is 'aal2'
-- (password and two-step code) or 'aal1' (password only).
create function test_helpers.sign_in(
  user_id uuid,
  branch_id uuid default null,
  level text default 'aal2'
)
returns void
language sql
as $$
  select
    set_config(
      'request.jwt.claims',
      json_build_object('sub', user_id, 'role', 'authenticated', 'aal', level)::text,
      true
    ),
    set_config('app.branch_id', coalesce(branch_id::text, ''), true),
    set_config('app.client_ip', '203.0.113.7', true);
$$;

-- Runs a statement and returns how many rows it read or changed.
create function test_helpers.row_count(statement text)
returns integer
language plpgsql
as $$
declare
  counted integer;
begin
  execute statement;
  get diagnostics counted = row_count;
  return counted;
end
$$;

-- True when the database refuses the statement with an error.
create function test_helpers.is_refused(statement text)
returns boolean
language plpgsql
as $$
begin
  execute statement;
  return false;
exception when others then
  return true;
end
$$;

-- True when the database refuses the statement with exactly this error code.
--   42501 = no right, or an access rule said no      23514 = a check failed
--   23505 = already exists                           P0001 = a guard refused
create function test_helpers.is_refused_with(statement text, expected_code text)
returns boolean
language plpgsql
as $$
begin
  execute statement;
  return false;
exception when others then
  return sqlstate = expected_code;
end
$$;

-- ---------------------------------------------------------------------------
-- Set aside whatever is already in the database, so the checks below count
-- only the made-up rows. Every existing user, branch and role is marked as
-- deleted, which hides it from every access rule. The triggers are switched
-- off for that moment, or the "last Admin" guard would refuse and the audit
-- log would fill with entries. The rollback at the end undoes all of it.
-- ---------------------------------------------------------------------------

alter table public.staff_user disable trigger user;
alter table public.branch disable trigger user;
alter table public.user_branch_role disable trigger user;
update public.user_branch_role set deleted_at = now() where deleted_at is null;
update public.staff_user set deleted_at = now() where deleted_at is null;
update public.branch set deleted_at = now() where deleted_at is null;
alter table public.staff_user enable trigger user;
alter table public.branch enable trigger user;
alter table public.user_branch_role enable trigger user;

-- ---------------------------------------------------------------------------
-- Made-up data: two branches and the people in them.
-- It is added as the database owner, which the access rules do not apply to.
--   ...001 Admin            ...002 Manager of A     ...003 HR in A
--   ...004 Manager of B     ...005 HR in B          ...006 HR in A and B
--   ...007 HR in A, deactivated                     ...008 HR in A, invited
--   ...009 to ...012        sign-ins with no staff_user row yet
-- ---------------------------------------------------------------------------

insert into auth.users (id, email)
select
  ('00000000-0000-4000-8000-0000000000' || lpad(n::text, 2, '0'))::uuid,
  'test.person.' || n || '@example.com'
from generate_series(1, 12) n;

insert into public.branch (id, name, code) values
  ('00000000-0000-4000-8000-000000000101', 'Test Branch A', 'TESTA'),
  ('00000000-0000-4000-8000-000000000102', 'Test Branch B', 'TESTB');

insert into public.staff_user (id, full_name, email, status, setup_completed_at)
select
  ('00000000-0000-4000-8000-0000000000' || lpad(n::text, 2, '0'))::uuid,
  'Test Person ' || n,
  'test.person.' || n || '@example.com',
  case n when 7 then 'DEACTIVATED' when 8 then 'INVITED' else 'ACTIVE' end::public.staff_user_status,
  case n when 8 then null else now() end
from generate_series(1, 8) n;

insert into public.user_branch_role (user_id, branch_id, role) values
  ('00000000-0000-4000-8000-000000000001', null, 'ADMIN'),
  ('00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000101', 'BRANCH_MANAGER'),
  ('00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000101', 'HR'),
  ('00000000-0000-4000-8000-000000000004', '00000000-0000-4000-8000-000000000102', 'BRANCH_MANAGER'),
  ('00000000-0000-4000-8000-000000000005', '00000000-0000-4000-8000-000000000102', 'HR'),
  ('00000000-0000-4000-8000-000000000006', '00000000-0000-4000-8000-000000000101', 'HR'),
  ('00000000-0000-4000-8000-000000000006', '00000000-0000-4000-8000-000000000102', 'HR'),
  ('00000000-0000-4000-8000-000000000007', '00000000-0000-4000-8000-000000000101', 'HR'),
  ('00000000-0000-4000-8000-000000000008', '00000000-0000-4000-8000-000000000101', 'HR');

-- The table shapes stop impossible roles, whoever asks.
select test_helpers.check('an Admin row cannot have a branch',
  test_helpers.is_refused($$insert into public.user_branch_role (user_id, branch_id, role) values ('00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000101', 'ADMIN')$$));
select test_helpers.check('a person cannot hold the same branch twice',
  test_helpers.is_refused_with($$insert into public.user_branch_role (user_id, branch_id, role) values ('00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000101', 'BRANCH_MANAGER')$$, '23505'));
select test_helpers.check('an HR user cannot also be a Branch Manager',
  test_helpers.is_refused($$insert into public.user_branch_role (user_id, branch_id, role) values ('00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000102', 'BRANCH_MANAGER')$$));

-- From here on, every statement runs as an ordinary signed-in person, exactly
-- as withUser() runs them.
set local role authenticated;

-- ---------------------------------------------------------------------------
-- Who can read what
-- ---------------------------------------------------------------------------

select test_helpers.sign_in('00000000-0000-4000-8000-000000000001');
select test_helpers.check('an Admin sees every user',
  (select count(*) from public.staff_user) = 8);
select test_helpers.check('an Admin sees both branches',
  (select count(*) from public.branch) = 2);
select test_helpers.check('list_users gives an Admin every user',
  (select count(*) from app.list_users()) = 8);

select test_helpers.sign_in('00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000101');
select test_helpers.check('the Manager of A sees themselves and the four HR users of A',
  (select count(*) from public.staff_user) = 5);
select test_helpers.check('the Manager of A does not see the HR user of B',
  (select count(*) from public.staff_user where id = '00000000-0000-4000-8000-000000000005') = 0);
select test_helpers.check('the Manager of A sees only branch A',
  (select count(*) from public.branch) = 1);
select test_helpers.check('the Manager of A holds BRANCH_MANAGER in branch A',
  app.has_role(array['BRANCH_MANAGER']));

-- A made-up branch setting gets nothing.
select test_helpers.sign_in('00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000102');
select test_helpers.check('the Manager of A has no access to branch B, even when app.branch_id says B',
  not app.has_branch_access('00000000-0000-4000-8000-000000000102'));
select test_helpers.check('the Manager of A holds no role in branch B',
  not app.has_role(array['HR', 'BRANCH_MANAGER', 'ADMIN']));
select test_helpers.check('the Manager of A still cannot read branch B',
  (select count(*) from public.branch where id = '00000000-0000-4000-8000-000000000102') = 0);

select test_helpers.sign_in('00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000101');
select test_helpers.check('an HR user sees only themselves',
  (select count(*) from public.staff_user) = 1);
select test_helpers.check('an HR user sees only their own role rows',
  (select count(*) from public.user_branch_role) = 1);
select test_helpers.check('an HR user cannot read the audit log',
  (select count(*) from public.audit_log) = 0);

select test_helpers.sign_in('00000000-0000-4000-8000-000000000006', '00000000-0000-4000-8000-000000000102');
select test_helpers.check('an HR user in A and B sees both branches',
  (select count(*) from public.branch) = 2);

-- ---------------------------------------------------------------------------
-- People who must get nothing
-- ---------------------------------------------------------------------------

select test_helpers.sign_in('00000000-0000-4000-8000-000000000001', null, 'aal1');
select test_helpers.check('an Admin who has only passed the password step sees no users',
  (select count(*) from public.staff_user) = 0);
select test_helpers.check('... and no branches',
  (select count(*) from public.branch) = 0);
select test_helpers.check('... and list_users gives them nothing',
  (select count(*) from app.list_users()) = 0);

select test_helpers.sign_in('00000000-0000-4000-8000-000000000007', '00000000-0000-4000-8000-000000000101');
select test_helpers.check('a deactivated user sees nothing, not even themselves',
  (select count(*) from public.staff_user) = 0 and (select count(*) from public.branch) = 0);

select test_helpers.sign_in('00000000-0000-4000-8000-000000000008', '00000000-0000-4000-8000-000000000101');
select test_helpers.check('an invited user who has not finished setup sees nothing',
  (select count(*) from public.staff_user) = 0 and (select count(*) from public.branch) = 0);

select test_helpers.sign_in('00000000-0000-4000-8000-000000000009');
select test_helpers.check('a sign-in with no staff_user row sees nothing',
  (select count(*) from public.staff_user) = 0 and (select count(*) from public.branch) = 0);

-- ---------------------------------------------------------------------------
-- Inviting users and giving roles
-- ---------------------------------------------------------------------------

select test_helpers.sign_in('00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000101');
-- "returning id" is how the app (Prisma) adds a row: it asks for the row back.
select test_helpers.check('the Manager of A can invite a user and read the new row back',
  test_helpers.row_count($$insert into public.staff_user (id, full_name, email, invited_by) values ('00000000-0000-4000-8000-000000000009', 'Test Person 9', 'test.person.9@example.com', '00000000-0000-4000-8000-000000000002') returning id$$) = 1);
select test_helpers.check('an invite cannot set the status',
  test_helpers.is_refused_with($$insert into public.staff_user (id, full_name, email, invited_by, status) values ('00000000-0000-4000-8000-000000000011', 'Test Person 11', 'test.person.11@example.com', '00000000-0000-4000-8000-000000000002', 'ACTIVE')$$, '42501'));
select test_helpers.check('... but not in another person''s name',
  test_helpers.is_refused($$insert into public.staff_user (id, full_name, email, invited_by) values ('00000000-0000-4000-8000-000000000010', 'Test Person 10', 'test.person.10@example.com', '00000000-0000-4000-8000-000000000001')$$));
select test_helpers.check('the Manager of A cannot make the new user a Branch Manager',
  test_helpers.is_refused($$insert into public.user_branch_role (user_id, branch_id, role) values ('00000000-0000-4000-8000-000000000009', '00000000-0000-4000-8000-000000000101', 'BRANCH_MANAGER')$$));
select test_helpers.check('... or an Admin',
  test_helpers.is_refused($$insert into public.user_branch_role (user_id, branch_id, role) values ('00000000-0000-4000-8000-000000000009', null, 'ADMIN')$$));
select test_helpers.check('... or HR in branch B',
  test_helpers.is_refused($$insert into public.user_branch_role (user_id, branch_id, role) values ('00000000-0000-4000-8000-000000000009', '00000000-0000-4000-8000-000000000102', 'HR')$$));
select test_helpers.check('the Manager of A can make the new user HR in branch A',
  test_helpers.row_count($$insert into public.user_branch_role (user_id, branch_id, role) values ('00000000-0000-4000-8000-000000000009', '00000000-0000-4000-8000-000000000101', 'HR') returning id$$) = 1);
select test_helpers.check('the Manager of A cannot add the HR user of B to branch A',
  test_helpers.is_refused($$insert into public.user_branch_role (user_id, branch_id, role) values ('00000000-0000-4000-8000-000000000005', '00000000-0000-4000-8000-000000000101', 'HR')$$));
select test_helpers.check('the Manager of A cannot make the new user HR in a second branch',
  test_helpers.is_refused_with($$insert into public.user_branch_role (user_id, branch_id, role) values ('00000000-0000-4000-8000-000000000009', '00000000-0000-4000-8000-000000000102', 'HR')$$, '42501'));
select test_helpers.check('the Manager of A cannot record an event about a user of branch B',
  test_helpers.is_refused_with($$select app.record_audit_event('MFA_RESET', '00000000-0000-4000-8000-000000000005')$$, 'P0001'));

select test_helpers.sign_in('00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000101');
select test_helpers.check('an HR user cannot invite anyone',
  test_helpers.is_refused($$insert into public.staff_user (id, full_name, email, invited_by) values ('00000000-0000-4000-8000-000000000010', 'Test Person 10', 'test.person.10@example.com', '00000000-0000-4000-8000-000000000003')$$));
select test_helpers.check('an HR user cannot add a branch',
  test_helpers.is_refused($$insert into public.branch (name, code) values ('Test Branch C', 'TESTC')$$));

select test_helpers.sign_in('00000000-0000-4000-8000-000000000001');
select test_helpers.check('an Admin can invite a user and make them an Admin',
  test_helpers.row_count($$insert into public.staff_user (id, full_name, email, invited_by) values ('00000000-0000-4000-8000-000000000010', 'Test Person 10', 'test.person.10@example.com', '00000000-0000-4000-8000-000000000001')$$) = 1
  and test_helpers.row_count($$insert into public.user_branch_role (user_id, branch_id, role) values ('00000000-0000-4000-8000-000000000010', null, 'ADMIN')$$) = 1);
-- The access rule refuses this (42501) before the "one Admin row" index would.
select test_helpers.check('an Admin cannot give themselves a role',
  test_helpers.is_refused_with($$insert into public.user_branch_role (user_id, branch_id, role) values ('00000000-0000-4000-8000-000000000001', null, 'ADMIN')$$, '42501'));
select test_helpers.check('an Admin can change a branch',
  test_helpers.row_count($$update public.branch set name = 'Test Branch B2' where id = '00000000-0000-4000-8000-000000000102' returning id$$) = 1);

-- ---------------------------------------------------------------------------
-- Changing users
-- ---------------------------------------------------------------------------

select test_helpers.sign_in('00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000101');
select test_helpers.check('the Manager of A can deactivate an HR user of A and read the row back',
  test_helpers.row_count($$update public.staff_user set status = 'DEACTIVATED' where id = '00000000-0000-4000-8000-000000000003' returning id$$) = 1);
select test_helpers.check('the Manager of A can deactivate an HR user who also works in B',
  test_helpers.row_count($$update public.staff_user set status = 'DEACTIVATED' where id = '00000000-0000-4000-8000-000000000006'$$) = 1);
select test_helpers.check('the Manager of A cannot change the HR user of B',
  test_helpers.row_count($$update public.staff_user set full_name = 'Changed' where id = '00000000-0000-4000-8000-000000000005'$$) = 0);
select test_helpers.check('the Manager of A cannot change the Manager of B',
  test_helpers.row_count($$update public.staff_user set status = 'DEACTIVATED' where id = '00000000-0000-4000-8000-000000000004'$$) = 0);
select test_helpers.check('the Manager of A cannot change the Admin',
  test_helpers.row_count($$update public.staff_user set status = 'DEACTIVATED' where id = '00000000-0000-4000-8000-000000000001'$$) = 0);
select test_helpers.check('nobody changes their own account',
  test_helpers.row_count($$update public.staff_user set full_name = 'Changed' where id = '00000000-0000-4000-8000-000000000002'$$) = 0);
select test_helpers.check('nobody can change an email address',
  test_helpers.is_refused($$update public.staff_user set email = 'changed@example.com' where id = '00000000-0000-4000-8000-000000000003'$$));
select test_helpers.check('a manager cannot set an invited user to active',
  test_helpers.is_refused($$update public.staff_user set status = 'ACTIVE' where id = '00000000-0000-4000-8000-000000000008'$$));
-- A check that changes a row and a check that reads it back are separate
-- statements: one statement cannot see its own change.
select test_helpers.check('the Manager of A can reactivate an HR user of A',
  test_helpers.row_count($$update public.staff_user set status = 'ACTIVE' where id = '00000000-0000-4000-8000-000000000003'$$) = 1);
select test_helpers.check('a reactivated user goes back to active when they had finished setup',
  (select status from public.staff_user where id = '00000000-0000-4000-8000-000000000003') = 'ACTIVE');

select test_helpers.check('the Manager of A can deactivate an invited user',
  test_helpers.row_count($$update public.staff_user set status = 'DEACTIVATED' where id = '00000000-0000-4000-8000-000000000008'$$) = 1);
select test_helpers.check('... and reactivate them',
  test_helpers.row_count($$update public.staff_user set status = 'ACTIVE' where id = '00000000-0000-4000-8000-000000000008'$$) = 1);
select test_helpers.check('reactivating a user who never finished setup gives INVITED',
  (select status from public.staff_user where id = '00000000-0000-4000-8000-000000000008') = 'INVITED');

select test_helpers.sign_in('00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000101');
select test_helpers.check('an HR user cannot change anyone',
  test_helpers.row_count($$update public.staff_user set full_name = 'Changed' where id = '00000000-0000-4000-8000-000000000008'$$) = 0);
select test_helpers.check('an HR user cannot record an event',
  test_helpers.is_refused_with($$select app.record_audit_event('MFA_RESET', '00000000-0000-4000-8000-000000000008')$$, 'P0001'));

-- Person 10 was made an Admin above but is still INVITED, so person 1 is the
-- only active Admin. Person 10 cannot act (not active); the owner can.
reset role;
select test_helpers.check('the last active Admin cannot be deactivated',
  test_helpers.is_refused_with($$update public.staff_user set status = 'DEACTIVATED' where id = '00000000-0000-4000-8000-000000000001'$$, 'P0001'));
set local role authenticated;

select test_helpers.sign_in('00000000-0000-4000-8000-000000000001', null, 'aal1');
select test_helpers.check('an Admin who has only passed the password step cannot invite',
  test_helpers.is_refused_with($$insert into public.staff_user (id, full_name, email, invited_by) values ('00000000-0000-4000-8000-000000000011', 'Test Person 11', 'test.person.11@example.com', '00000000-0000-4000-8000-000000000001')$$, '42501'));

-- ---------------------------------------------------------------------------
-- Things nobody may do
-- ---------------------------------------------------------------------------

select test_helpers.sign_in('00000000-0000-4000-8000-000000000001');
select test_helpers.check('nobody can delete a user',
  test_helpers.is_refused($$delete from public.staff_user where id = '00000000-0000-4000-8000-000000000008'$$));
select test_helpers.check('nobody can delete a branch',
  test_helpers.is_refused($$delete from public.branch$$));
select test_helpers.check('nobody can delete a role row',
  test_helpers.is_refused($$delete from public.user_branch_role$$));
select test_helpers.check('nobody can change a role row',
  test_helpers.is_refused($$update public.user_branch_role set role = 'ADMIN'$$));
select test_helpers.check('nobody can add to the audit log directly',
  test_helpers.is_refused($$insert into public.audit_log (action) values ('MADE_UP')$$));
select test_helpers.check('nobody can change the audit log',
  test_helpers.is_refused($$update public.audit_log set action = 'CHANGED'$$));
select test_helpers.check('nobody can delete from the audit log',
  test_helpers.is_refused($$delete from public.audit_log$$));

-- ---------------------------------------------------------------------------
-- The audit log
-- ---------------------------------------------------------------------------

select test_helpers.check('inviting a user was logged in the inviter''s name, with the address',
  (select count(*) from public.audit_log
   where action = 'INSERT' and table_name = 'staff_user'
     and row_id = '00000000-0000-4000-8000-000000000009'
     and actor_user_id = '00000000-0000-4000-8000-000000000002'
     and ip = '203.0.113.7') = 1);
select test_helpers.check('deactivating a user was logged with the old and new status',
  (select count(*) from public.audit_log
   where action = 'UPDATE' and table_name = 'staff_user'
     and row_id = '00000000-0000-4000-8000-000000000006'
     and old ->> 'status' = 'ACTIVE' and new ->> 'status' = 'DEACTIVATED') = 1);
select test_helpers.check('an Admin can record a named event',
  test_helpers.row_count($$select app.record_audit_event('MFA_RESET', '00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000101')$$) = 1);
select test_helpers.check('... and it is logged in their name',
  (select count(*) from public.audit_log where action = 'MFA_RESET' and actor_user_id = '00000000-0000-4000-8000-000000000001') = 1);
select test_helpers.check('an event with a made-up name is refused',
  test_helpers.is_refused($$select app.record_audit_event('MADE_UP', '00000000-0000-4000-8000-000000000003')$$));

select test_helpers.check('an Admin can change a user',
  test_helpers.row_count($$update public.staff_user set full_name = 'Test Person Five' where id = '00000000-0000-4000-8000-000000000005'$$) = 1);
select test_helpers.check('a change an Admin made to a user is filed under no branch',
  (select count(*) from public.audit_log where row_id = '00000000-0000-4000-8000-000000000005' and action = 'UPDATE' and branch_id is null) = 1);

select test_helpers.sign_in('00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000101');
select test_helpers.check('list_users gives the Manager of A their own branch only',
  (select count(*) from app.list_users()) = 6
  and (select count(*) from app.list_users() where id = '00000000-0000-4000-8000-000000000005') = 0);
select test_helpers.check('the Manager of A reads the audit entries of branch A only',
  (select count(*) from public.audit_log) > 0
  and (select count(*) from public.audit_log where branch_id is distinct from '00000000-0000-4000-8000-000000000101') = 0);

select test_helpers.sign_in('00000000-0000-4000-8000-000000000007');
select test_helpers.check('a deactivated user cannot record an event',
  test_helpers.is_refused($$select app.record_audit_event('MFA_RESET', '00000000-0000-4000-8000-000000000003')$$));

-- ---------------------------------------------------------------------------
-- A Branch Manager of two branches, and a branch that is switched off
-- ---------------------------------------------------------------------------

-- Only an Admin gives a person another branch. Here the owner does it, to
-- keep the made-up data simple.
reset role;
insert into public.user_branch_role (user_id, branch_id, role)
values ('00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000102', 'BRANCH_MANAGER');
set local role authenticated;

select test_helpers.sign_in('00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000102');
select test_helpers.check('a Manager of A and B sees both branches',
  (select count(*) from public.branch) = 2);
select test_helpers.check('... and holds BRANCH_MANAGER in branch B',
  app.has_role(array['BRANCH_MANAGER']));
select test_helpers.check('... and sees the HR user of B',
  (select count(*) from public.staff_user where id = '00000000-0000-4000-8000-000000000005') = 1);
select test_helpers.check('... and can change the HR user of B',
  test_helpers.row_count($$update public.staff_user set full_name = 'Test Person 5' where id = '00000000-0000-4000-8000-000000000005' returning id$$) = 1);
select test_helpers.check('... and that change is filed under the branch they are working in',
  (select count(*) from public.audit_log
   where row_id = '00000000-0000-4000-8000-000000000005' and action = 'UPDATE' and branch_id = '00000000-0000-4000-8000-000000000102') = 1);
select test_helpers.check('... but still cannot change the other Manager of B',
  test_helpers.row_count($$update public.staff_user set full_name = 'Changed' where id = '00000000-0000-4000-8000-000000000004'$$) = 0);

-- A change to a user is filed under a branch the user works in, never under
-- a branch whose other managers have no business reading about them.
select test_helpers.check('a Manager of A and B, working in B, can change an HR user of A',
  test_helpers.row_count($$update public.staff_user set full_name = 'Test Person Three' where id = '00000000-0000-4000-8000-000000000003'$$) = 1);
select test_helpers.check('... and that change is filed under branch A, not B',
  (select count(*) from public.audit_log
   where row_id = '00000000-0000-4000-8000-000000000003' and new ->> 'full_name' = 'Test Person Three' and branch_id = '00000000-0000-4000-8000-000000000101') = 1
  and (select count(*) from public.audit_log
       where row_id = '00000000-0000-4000-8000-000000000003' and branch_id = '00000000-0000-4000-8000-000000000102') = 0);
select test_helpers.check('... and they cannot record an event about that user under branch B',
  test_helpers.is_refused_with($$select app.record_audit_event('MFA_RESET', '00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000102')$$, 'P0001'));
select test_helpers.check('... but can under branch A',
  test_helpers.row_count($$select app.record_audit_event('MFA_RESET', '00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000101')$$) = 1);

-- A manager gives a new person one branch: the one they are working in.
select test_helpers.check('a Manager of A and B, working in B, can invite a user',
  test_helpers.row_count($$insert into public.staff_user (id, full_name, email, invited_by) values ('00000000-0000-4000-8000-000000000011', 'Test Person 11', 'test.person.11@example.com', '00000000-0000-4000-8000-000000000002') returning id$$) = 1);
select test_helpers.check('... cannot make them HR in the branch they are not working in',
  test_helpers.is_refused_with($$insert into public.user_branch_role (user_id, branch_id, role) values ('00000000-0000-4000-8000-000000000011', '00000000-0000-4000-8000-000000000101', 'HR')$$, '42501'));
select test_helpers.check('... can make them HR in the branch they are working in',
  test_helpers.row_count($$insert into public.user_branch_role (user_id, branch_id, role) values ('00000000-0000-4000-8000-000000000011', '00000000-0000-4000-8000-000000000102', 'HR') returning id$$) = 1);
select test_helpers.sign_in('00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000101');
select test_helpers.check('... and cannot then give them a second branch: that is for an Admin',
  test_helpers.is_refused_with($$insert into public.user_branch_role (user_id, branch_id, role) values ('00000000-0000-4000-8000-000000000011', '00000000-0000-4000-8000-000000000101', 'HR')$$, '42501'));
select test_helpers.check('the function that picks the audit branch cannot be called directly',
  test_helpers.is_refused_with($$select app.audit_branch_for_user_change('00000000-0000-4000-8000-000000000003')$$, '42501'));

select test_helpers.sign_in('00000000-0000-4000-8000-000000000004', '00000000-0000-4000-8000-000000000102');
select test_helpers.check('the other Manager of B reads nothing in the audit log about the HR user of A',
  (select count(*) from public.audit_log where row_id = '00000000-0000-4000-8000-000000000003') = 0);

select test_helpers.sign_in('00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000101');
select test_helpers.check('an HR user cannot switch a branch off',
  test_helpers.row_count($$update public.branch set active = false where id = '00000000-0000-4000-8000-000000000101'$$) = 0);

select test_helpers.sign_in('00000000-0000-4000-8000-000000000001');
select test_helpers.check('an Admin can switch a branch off',
  test_helpers.row_count($$update public.branch set active = false where id = '00000000-0000-4000-8000-000000000102' returning id$$) = 1);
select test_helpers.check('an Admin still sees a branch that is switched off',
  (select count(*) from public.branch) = 2);

select test_helpers.sign_in('00000000-0000-4000-8000-000000000005', '00000000-0000-4000-8000-000000000102');
select test_helpers.check('the HR user of a switched-off branch sees no branch',
  (select count(*) from public.branch) = 0);
select test_helpers.check('... has no access to it',
  not app.has_branch_access('00000000-0000-4000-8000-000000000102'));
select test_helpers.check('... and holds no role in it',
  not app.has_role(array['HR']));

select test_helpers.sign_in('00000000-0000-4000-8000-000000000004', '00000000-0000-4000-8000-000000000102');
select test_helpers.check('the Manager of only a switched-off branch sees nobody but themselves',
  (select count(*) from public.staff_user) = 1);
select test_helpers.check('... and cannot invite',
  test_helpers.is_refused_with($$insert into public.staff_user (id, full_name, email, invited_by) values ('00000000-0000-4000-8000-000000000012', 'Test Person 12', 'test.person.12@example.com', '00000000-0000-4000-8000-000000000004')$$, '42501'));
select test_helpers.check('... and cannot read the audit log of that branch',
  (select count(*) from public.audit_log) = 0);

select test_helpers.sign_in('00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000101');
select test_helpers.check('a Manager of A and B keeps branch A when B is switched off',
  (select count(*) from public.branch) = 1 and app.has_role(array['BRANCH_MANAGER']));
select test_helpers.check('... and no longer sees the HR user of B',
  (select count(*) from public.staff_user where id = '00000000-0000-4000-8000-000000000005') = 0);
select test_helpers.check('... not even the one they invited into B, nor that person''s role',
  (select count(*) from public.staff_user where id = '00000000-0000-4000-8000-000000000011') = 0
  and (select count(*) from public.user_branch_role where user_id = '00000000-0000-4000-8000-000000000011') = 0);
select test_helpers.check('... and cannot change the HR user of B',
  test_helpers.row_count($$update public.staff_user set full_name = 'Changed' where id = '00000000-0000-4000-8000-000000000005'$$) = 0);
select test_helpers.check('... and cannot read the audit log of B',
  (select count(*) from public.audit_log where branch_id = '00000000-0000-4000-8000-000000000102') = 0);
select test_helpers.check('... and list_users shows them only branch A as their own',
  (select jsonb_array_length(branches) from app.list_users() where id = '00000000-0000-4000-8000-000000000002') = 1);
select test_helpers.sign_in('00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000102');
select test_helpers.check('... and cannot give a role in B',
  test_helpers.is_refused_with($$insert into public.user_branch_role (user_id, branch_id, role) values ('00000000-0000-4000-8000-000000000011', '00000000-0000-4000-8000-000000000102', 'HR')$$, '42501'));

-- An Admin role belongs to no branch, wherever the Admin was working.
select test_helpers.sign_in('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000101');
select test_helpers.check('an Admin working in branch A can invite a user',
  test_helpers.row_count($$insert into public.staff_user (id, full_name, email, invited_by) values ('00000000-0000-4000-8000-000000000012', 'Test Person 12', 'test.person.12@example.com', '00000000-0000-4000-8000-000000000001')$$) = 1);
select test_helpers.check('... and make them an Admin',
  test_helpers.row_count($$insert into public.user_branch_role (user_id, branch_id, role) values ('00000000-0000-4000-8000-000000000012', null, 'ADMIN')$$) = 1);
select test_helpers.check('... and both entries are filed under no branch',
  (select count(*) from public.audit_log
   where actor_user_id = '00000000-0000-4000-8000-000000000001' and action = 'INSERT' and branch_id is null
     and (row_id = '00000000-0000-4000-8000-000000000012' or new ->> 'user_id' = '00000000-0000-4000-8000-000000000012')) = 2);

select test_helpers.sign_in('00000000-0000-4000-8000-000000000001');
select test_helpers.check('an Admin can switch the branch back on',
  test_helpers.row_count($$update public.branch set active = true where id = '00000000-0000-4000-8000-000000000102' returning id$$) = 1);
select test_helpers.sign_in('00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000102');
select test_helpers.check('... and its Manager reads its audit log again',
  (select count(*) from public.audit_log where branch_id = '00000000-0000-4000-8000-000000000102') > 0);
select test_helpers.sign_in('00000000-0000-4000-8000-000000000005', '00000000-0000-4000-8000-000000000102');
select test_helpers.check('... and its HR user has access again',
  (select count(*) from public.branch) = 1 and app.has_role(array['HR']));

-- ---------------------------------------------------------------------------
-- Finishing setup
-- ---------------------------------------------------------------------------

-- Person 8 is invited and has no authenticator app, so nothing happens.
select test_helpers.sign_in('00000000-0000-4000-8000-000000000008');
select app.complete_my_setup();
reset role;
select test_helpers.check('finishing setup does nothing without an authenticator app',
  (select status from public.staff_user where id = '00000000-0000-4000-8000-000000000008') = 'INVITED');

-- Give them a working app, as the database owner.
insert into auth.mfa_factors (id, user_id, factor_type, status, created_at, updated_at)
values (gen_random_uuid(), '00000000-0000-4000-8000-000000000008', 'totp', 'verified', now(), now());

set local role authenticated;
select test_helpers.sign_in('00000000-0000-4000-8000-000000000008', null, 'aal1');
select app.complete_my_setup();
reset role;
select test_helpers.check('finishing setup does nothing before the two-step code is accepted',
  (select status from public.staff_user where id = '00000000-0000-4000-8000-000000000008') = 'INVITED');

set local role authenticated;
select test_helpers.sign_in('00000000-0000-4000-8000-000000000008');
select app.complete_my_setup();
reset role;
select test_helpers.check('finishing setup makes the person active',
  (select status from public.staff_user where id = '00000000-0000-4000-8000-000000000008') = 'ACTIVE');

-- Nothing above is kept.
rollback;
