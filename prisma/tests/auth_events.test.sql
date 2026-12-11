-- Tests for the auth_events migration: the four functions behind the
-- sign-in events, re-sent invitations and the "is this email a user?" check.
--
-- Run them with:  npm run test:db
--
-- Everything happens inside one transaction that is rolled back at the end,
-- so no test data stays in the database. The helpers are the same as in
-- auth_core.test.sql.

begin;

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
-- Made-up data, added as the database owner.
--   ...001 Admin            ...002 Manager of A     ...003 HR in A
--   ...004 HR in B          ...005 HR in A, invited
--   ...006 a sign-in with no staff_user row
-- ---------------------------------------------------------------------------

insert into auth.users (id, email)
select
  ('00000000-0000-4000-8000-0000000000' || lpad(n::text, 2, '0'))::uuid,
  'test.person.' || n || '@example.com'
from generate_series(1, 6) n;

insert into public.branch (id, name, code) values
  ('00000000-0000-4000-8000-000000000101', 'Test Branch A', 'TESTA'),
  ('00000000-0000-4000-8000-000000000102', 'Test Branch B', 'TESTB');

insert into public.staff_user (id, full_name, email, status, setup_completed_at, invited_at)
select
  ('00000000-0000-4000-8000-0000000000' || lpad(n::text, 2, '0'))::uuid,
  'Test Person ' || n,
  'test.person.' || n || '@example.com',
  case n when 5 then 'INVITED' else 'ACTIVE' end::public.staff_user_status,
  case n when 5 then null else now() end,
  now() - interval '3 days'
from generate_series(1, 5) n;

insert into public.user_branch_role (user_id, branch_id, role) values
  ('00000000-0000-4000-8000-000000000001', null, 'ADMIN'),
  ('00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000101', 'BRANCH_MANAGER'),
  ('00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000101', 'HR'),
  ('00000000-0000-4000-8000-000000000004', '00000000-0000-4000-8000-000000000102', 'HR'),
  ('00000000-0000-4000-8000-000000000005', '00000000-0000-4000-8000-000000000101', 'HR');

set local role authenticated;

-- ---------------------------------------------------------------------------
-- Is this email already a user?
-- ---------------------------------------------------------------------------

select test_helpers.sign_in('00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000101');
select test_helpers.check('a Branch Manager learns that an email in another branch is taken',
  app.staff_email_exists('test.person.4@example.com'));
select test_helpers.check('... whatever the capitals and spaces',
  app.staff_email_exists('  Test.Person.4@Example.com '));
select test_helpers.check('... and that an unknown email is free',
  not app.staff_email_exists('nobody@example.com'));

select test_helpers.sign_in('00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000101');
select test_helpers.check('an HR user always gets "no", so they learn nothing',
  not app.staff_email_exists('test.person.4@example.com'));

select test_helpers.sign_in('00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000101', 'aal1');
select test_helpers.check('a Branch Manager who has only typed their password gets "no"',
  not app.staff_email_exists('test.person.4@example.com'));

-- ---------------------------------------------------------------------------
-- An invitation sent again
-- ---------------------------------------------------------------------------

select test_helpers.sign_in('00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000101');
select test_helpers.check('a Branch Manager can mark an invitation of their branch as sent again',
  test_helpers.row_count($$select app.mark_invite_resent('00000000-0000-4000-8000-000000000005')$$) = 1);
select test_helpers.check('... and the invited date is now today',
  (select invited_at > now() - interval '1 minute' from public.staff_user where id = '00000000-0000-4000-8000-000000000005'));
select test_helpers.check('... but not for a person who has finished setting up',
  test_helpers.is_refused_with($$select app.mark_invite_resent('00000000-0000-4000-8000-000000000003')$$, 'P0001'));
select test_helpers.check('... and not for a person of another branch',
  test_helpers.is_refused_with($$select app.mark_invite_resent('00000000-0000-4000-8000-000000000004')$$, 'P0001'));
select test_helpers.check('nobody can change the invited date directly',
  test_helpers.is_refused_with($$update public.staff_user set invited_at = now() where id = '00000000-0000-4000-8000-000000000005'$$, '42501'));

select test_helpers.sign_in('00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000101');
select test_helpers.check('an HR user cannot mark an invitation as sent again',
  test_helpers.is_refused_with($$select app.mark_invite_resent('00000000-0000-4000-8000-000000000005')$$, 'P0001'));

-- ---------------------------------------------------------------------------
-- Sign-in events
-- ---------------------------------------------------------------------------

select test_helpers.sign_in('00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000101');
select test_helpers.check('a signed-in person can record their own sign-in',
  test_helpers.row_count($$select app.record_sign_in_event('LOGIN')$$) = 1);
select test_helpers.check('a made-up event name is refused',
  test_helpers.is_refused_with($$select app.record_sign_in_event('MADE_UP')$$, 'P0001'));
select test_helpers.check('an event of user management cannot be recorded this way',
  test_helpers.is_refused_with($$select app.record_sign_in_event('MFA_RESET')$$, 'P0001'));
select test_helpers.check('a new authenticator app is refused for a person who has none',
  test_helpers.is_refused_with($$select app.record_sign_in_event('MFA_ENROLLED')$$, 'P0001'));

-- Supabase now holds a verified app for the HR user, and two open sessions.
reset role;
insert into auth.mfa_factors (id, user_id, factor_type, status, created_at, updated_at)
values ('00000000-0000-4000-8000-000000000903', '00000000-0000-4000-8000-000000000003', 'totp', 'verified', now(), now());
insert into auth.sessions (id, user_id, created_at, updated_at) values
  ('00000000-0000-4000-8000-000000000913', '00000000-0000-4000-8000-000000000003', now(), now()),
  ('00000000-0000-4000-8000-000000000923', '00000000-0000-4000-8000-000000000003', now(), now()),
  ('00000000-0000-4000-8000-000000000914', '00000000-0000-4000-8000-000000000004', now(), now());
set local role authenticated;

select test_helpers.check('... and accepted once Supabase holds a verified app for them',
  test_helpers.row_count($$select app.record_sign_in_event('MFA_ENROLLED')$$) = 1);

-- A person who has only typed their password.
select test_helpers.sign_in('00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000101', 'aal1');
select test_helpers.check('a person who has only typed their password cannot record a sign-in',
  test_helpers.is_refused_with($$select app.record_sign_in_event('LOGIN')$$, 'P0001'));
select test_helpers.check('... nor a new authenticator app',
  test_helpers.is_refused_with($$select app.record_sign_in_event('MFA_ENROLLED')$$, 'P0001'));
-- A wrong code happens before the person is fully signed in.
select test_helpers.check('... but their wrong two-step code can be recorded',
  test_helpers.row_count($$select app.record_sign_in_event('LOGIN_FAILED')$$) = 1);
select test_helpers.check('a wrong password cannot be recorded from inside a session',
  test_helpers.is_refused_with($$select app.record_failed_sign_in('test.person.1@example.com')$$, 'P0001'));
select test_helpers.check('the function that writes the entry cannot be called directly',
  test_helpers.is_refused_with(
    $$select app.log_failed_sign_in('00000000-0000-4000-8000-000000000001', null)$$, '42501'));

-- 29 more wrong codes. Only 20 an hour are kept.
select app.record_sign_in_event('LOGIN_FAILED') from generate_series(1, 29);

-- A person who is still "invited" has no sign-in to record yet.
select test_helpers.sign_in('00000000-0000-4000-8000-000000000005', null);
select test_helpers.check('an invited person cannot record a sign-in',
  test_helpers.is_refused_with($$select app.record_sign_in_event('LOGIN')$$, 'P0001'));

select test_helpers.sign_in('00000000-0000-4000-8000-000000000006', null);
select test_helpers.check('a sign-in with no StaffHub account can record nothing',
  test_helpers.is_refused_with($$select app.record_sign_in_event('LOGIN')$$, 'P0001')
  and test_helpers.is_refused_with($$select app.record_sign_in_event('LOGIN_FAILED')$$, 'P0001'));

-- ---------------------------------------------------------------------------
-- Ending a person's sessions
-- ---------------------------------------------------------------------------

select test_helpers.sign_in('00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000101');
select test_helpers.check('an HR user cannot end anyone''s sessions',
  test_helpers.is_refused_with($$select app.end_sessions_of('00000000-0000-4000-8000-000000000003')$$, 'P0001'));

select test_helpers.sign_in('00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000101');
select test_helpers.check('a Branch Manager cannot end the sessions of a person in another branch',
  test_helpers.is_refused_with($$select app.end_sessions_of('00000000-0000-4000-8000-000000000004')$$, 'P0001'));
select test_helpers.check('... nor an Admin''s',
  test_helpers.is_refused_with($$select app.end_sessions_of('00000000-0000-4000-8000-000000000001')$$, 'P0001'));
select app.end_sessions_of('00000000-0000-4000-8000-000000000003');

reset role;
select test_helpers.check('a Branch Manager ends every session of an HR user in their branch',
  (select count(*) from auth.sessions where user_id = '00000000-0000-4000-8000-000000000003') = 0);
select test_helpers.check('... and nobody else''s',
  (select count(*) from auth.sessions where user_id = '00000000-0000-4000-8000-000000000004') = 1);
select test_helpers.check('only the app''s role may run the new functions',
  not has_function_privilege('anon', 'app.record_failed_sign_in(text)', 'execute')
  and not has_function_privilege('anon', 'app.record_sign_in_event(text)', 'execute')
  and not has_function_privilege('anon', 'app.staff_email_exists(text)', 'execute')
  and not has_function_privilege('anon', 'app.mark_invite_resent(uuid)', 'execute')
  and not has_function_privilege('anon', 'app.end_sessions_of(uuid)', 'execute')
  and not has_function_privilege('authenticated', 'app.log_failed_sign_in(uuid, uuid)', 'execute'));
-- A deactivated person who still holds a password-only session.
alter table public.staff_user disable trigger user;
update public.staff_user set status = 'DEACTIVATED' where id = '00000000-0000-4000-8000-000000000004';
alter table public.staff_user enable trigger user;
set local role authenticated;

select test_helpers.sign_in('00000000-0000-4000-8000-000000000004', '00000000-0000-4000-8000-000000000102');
select test_helpers.check('a deactivated person can record nothing',
  test_helpers.is_refused_with($$select app.record_sign_in_event('LOGIN')$$, 'P0001')
  and test_helpers.is_refused_with($$select app.record_sign_in_event('LOGIN_FAILED')$$, 'P0001'));

-- Nobody signed in at all: what withNoUser() sets.
select set_config('request.jwt.claims', '{"role":"authenticated"}', true),
       set_config('app.branch_id', '', true),
       set_config('app.client_ip', '203.0.113.7', true);
select test_helpers.check('with nobody signed in, a sign-in event is refused',
  test_helpers.is_refused_with($$select app.record_sign_in_event('LOGIN')$$, 'P0001')
  and test_helpers.is_refused_with($$select app.record_sign_in_event('LOGIN_FAILED')$$, 'P0001'));
select test_helpers.check('with nobody signed in, no table can be read',
  (select count(*) from public.staff_user) = 0
  and (select count(*) from public.branch) = 0
  and (select count(*) from public.audit_log) = 0);
select test_helpers.check('with nobody signed in, an email cannot be looked up',
  not app.staff_email_exists('test.person.4@example.com'));

-- ---------------------------------------------------------------------------
-- A wrong password
-- ---------------------------------------------------------------------------

select app.record_failed_sign_in(' Test.Person.2@example.com ');
select app.record_failed_sign_in('nobody@example.com');
select app.record_failed_sign_in(null);
-- The HR user already has 20 wrong codes this hour. A wrong password for
-- the same account is a different kind and is still logged.
select app.record_failed_sign_in('test.person.3@example.com');
-- 25 tries for one account. Only 20 an hour are kept.
select app.record_failed_sign_in('test.person.1@example.com') from generate_series(1, 25);

select test_helpers.sign_in('00000000-0000-4000-8000-000000000001');
select test_helpers.check('a wrong password for a known account is logged against that account, with no actor',
  (select count(*) from public.audit_log
   where action = 'LOGIN_FAILED' and row_id = '00000000-0000-4000-8000-000000000002'
     and actor_user_id is null and ip = '203.0.113.7') = 1);
select test_helpers.check('the email that was typed is not stored',
  (select count(*) from public.audit_log
   where action = 'LOGIN_FAILED' and at = now()
     and (old is not null or new is not null)) = 0);
select test_helpers.check('nothing is logged for an email that is not a user, or for no email',
  -- Entries added by this run all carry its start time, which is now():
  -- 20 wrong codes, and 1 + 1 + 20 wrong passwords.
  (select count(*) from public.audit_log where action = 'LOGIN_FAILED' and at = now()) = 42);
select test_helpers.check('at most 20 wrong passwords an hour are logged for one account',
  (select count(*) from public.audit_log
   where action = 'LOGIN_FAILED' and row_id = '00000000-0000-4000-8000-000000000001') = 20);
select test_helpers.check('at most 20 wrong codes an hour are logged for one person, in their own name',
  (select count(*) from public.audit_log
   where action = 'LOGIN_FAILED' and actor_user_id = '00000000-0000-4000-8000-000000000003'
     and row_id = '00000000-0000-4000-8000-000000000003' and branch_id is null) = 20);
select test_helpers.check('wrong codes do not use up the room for wrong passwords',
  (select count(*) from public.audit_log
   where action = 'LOGIN_FAILED' and actor_user_id is null
     and row_id = '00000000-0000-4000-8000-000000000003') = 1);
select test_helpers.check('one entry says that the limit was reached, for each kind',
  (select count(*) from public.audit_log where action = 'LOGIN_FAILED_LIMIT' and at = now()) = 2);
select test_helpers.check('the sign-in is logged in the person''s own name, under no branch',
  (select count(*) from public.audit_log
   where action = 'LOGIN' and actor_user_id = '00000000-0000-4000-8000-000000000003'
     and row_id = '00000000-0000-4000-8000-000000000003' and branch_id is null) = 1);
select test_helpers.check('the new authenticator app is logged',
  (select count(*) from public.audit_log
   where action = 'MFA_ENROLLED' and actor_user_id = '00000000-0000-4000-8000-000000000003') = 1);

select test_helpers.sign_in('00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000101');
select test_helpers.check('a Branch Manager does not read sign-in events',
  (select count(*) from public.audit_log
   where action in ('LOGIN', 'LOGIN_FAILED', 'LOGIN_FAILED_LIMIT', 'MFA_ENROLLED')) = 0);

-- Nothing above is kept.
rollback;
