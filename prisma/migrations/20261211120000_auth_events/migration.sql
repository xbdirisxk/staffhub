-- Auth events: the small functions the sign-in and user-management screens
-- need, added after the auth_core migration.
--
--   1. staff_email_exists      is this email already a user?
--   2. mark_invite_resent      note the day an invitation was sent again
--   3. record_sign_in_event    log a sign-in, a wrong code, a new authenticator
--   4. record_failed_sign_in   log a wrong password for a known account
--   5. end_sessions_of         end a person's open sessions (two-step reset)
--
-- Each runs with the rights of the database owner ("security definer") and
-- pins its search path, like the helpers in auth_core. The tests are in
-- prisma/tests/auth_events.test.sql (npm run test:db).
-- Never edit this file after it has been applied. Add a new migration instead.

-- ---------------------------------------------------------------------------
-- 1. Is this email already a user?
-- ---------------------------------------------------------------------------
-- Asked before an invitation is sent, so no email goes to a person who
-- already has an account. A Branch Manager cannot see the users of other
-- branches, so the table itself cannot tell them; this function answers
-- yes or no and nothing else. Only an Admin or a Branch Manager gets an
-- answer: for anyone else it always says no.
create function app.staff_email_exists(p_email text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (app.is_admin() or app.is_branch_manager())
    and exists (
      select 1
      from public.staff_user u
      where lower(u.email) = lower(btrim(p_email))
        and u.deleted_at is null
    )
$$;

-- ---------------------------------------------------------------------------
-- 2. An invitation was sent again
-- ---------------------------------------------------------------------------
-- Sets the "invited" date to now, so the users list shows the day the newest
-- invitation went out. Nobody has the right to change that date directly:
-- this function does it, and only for a person the asker manages who has not
-- finished setting up.
create function app.mark_invite_resent(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not app.can_manage_user(p_user_id) then
    raise exception 'You do not manage this user';
  end if;

  update public.staff_user
  set invited_at = now()
  where id = p_user_id
    and status = 'INVITED'
    and deleted_at is null;

  if not found then
    raise exception 'This user has no invitation to send again';
  end if;
end
$$;

-- ---------------------------------------------------------------------------
-- 3. Sign-in events about the signed-in person
-- ---------------------------------------------------------------------------

-- Writes one "sign-in failed" entry, shared by the two functions below.
-- Nobody may call it directly: it trusts the account it is given.
--   - failed_by is the person, for a wrong two-step code (they have typed
--     their password, so we know who they are), and empty for a wrong
--     password (nobody is signed in).
--   - At most 20 entries an hour for one account and one kind, so somebody
--     guessing cannot fill the log, and wrong codes cannot use up the room
--     for wrong passwords. The 20th is followed by one LOGIN_FAILED_LIMIT
--     entry, so a reader knows that later tries in that hour are not listed.
--   - The lock makes two tries at the same moment take turns, so the count
--     is right.
create function app.log_failed_sign_in(account_id uuid, failed_by uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  logged_this_hour integer;
begin
  perform pg_advisory_xact_lock(
    hashtextextended('staffhub.failed_sign_in.' || account_id::text, 0)
  );

  select count(*) into logged_this_hour
  from public.audit_log a
  where a.action = 'LOGIN_FAILED'
    and a.table_name = 'staff_user'
    and a.row_id = account_id
    and (a.actor_user_id is null) = (failed_by is null)
    and a.at > now() - interval '1 hour';

  if logged_this_hour >= 20 then
    return;
  end if;

  insert into public.audit_log
    (actor_user_id, actor_type, branch_id, ip, action, table_name, row_id)
  values (
    failed_by,
    'STAFF',
    null,
    nullif(current_setting('app.client_ip', true), '')::inet,
    'LOGIN_FAILED',
    'staff_user',
    account_id
  );

  if logged_this_hour = 19 then
    insert into public.audit_log
      (actor_user_id, actor_type, branch_id, ip, action, table_name, row_id)
    values (
      failed_by,
      'STAFF',
      null,
      nullif(current_setting('app.client_ip', true), '')::inet,
      'LOGIN_FAILED_LIMIT',
      'staff_user',
      account_id
    );
  end if;
end
$$;

-- The person is always the one in the session: it is never passed in, so
-- nobody can log an event in another person's name.
--   LOGIN         the password and the two-step code were both accepted.
--                 Only for an active person whose code was accepted (aal2).
--   MFA_ENROLLED  the person finished setting up an authenticator app.
--                 The same, and Supabase must hold a verified app for them.
--   LOGIN_FAILED  the password was right and the two-step code was wrong.
--                 The person has only typed their password (aal1), so this
--                 one asks only for an account that is not deactivated.
-- The entry is filed under no branch, so Admins read it.
create function app.record_sign_in_event(p_action text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
begin
  if p_action not in ('LOGIN', 'LOGIN_FAILED', 'MFA_ENROLLED') then
    raise exception 'Unknown sign-in event: %', p_action;
  end if;

  if me is null then
    raise exception 'Only a person with a StaffHub account can record a sign-in event';
  end if;

  if p_action = 'LOGIN_FAILED' then
    if not exists (
      select 1
      from public.staff_user u
      where u.id = me
        and u.deleted_at is null
        and u.status <> 'DEACTIVATED'
    ) then
      raise exception 'Only a person with a StaffHub account can record a sign-in event';
    end if;

    perform app.log_failed_sign_in(me, me);
    return;
  end if;

  if not app.is_active_user() then
    raise exception 'Only a fully signed-in, active person can record this sign-in event';
  end if;

  if p_action = 'MFA_ENROLLED' and not exists (
    select 1
    from auth.mfa_factors f
    where f.user_id = me and f.status = 'verified'
  ) then
    raise exception 'This person has no authenticator app set up';
  end if;

  insert into public.audit_log
    (actor_user_id, actor_type, branch_id, ip, action, table_name, row_id)
  values (
    me,
    'STAFF',
    null,
    nullif(current_setting('app.client_ip', true), '')::inet,
    p_action,
    'staff_user',
    me
  );
end
$$;

-- ---------------------------------------------------------------------------
-- 4. A wrong password
-- ---------------------------------------------------------------------------
-- Nobody is signed in when a password is wrong, so there is no person in the
-- session. The app passes the email that was typed.
--   - It is refused inside a signed-in session: nobody may log a failure
--     against another person's account.
--   - Nothing is logged for an email that is not a user: the log never holds
--     text a stranger typed (it could even be a password typed in the wrong
--     box).
--   - The email itself is not stored, only which account it was.
-- The entry has no actor and no branch, so Admins read it.
create function app.record_failed_sign_in(p_email text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  account_id uuid;
begin
  if (select auth.uid()) is not null then
    raise exception 'A wrong password is only recorded when nobody is signed in';
  end if;

  select u.id into account_id
  from public.staff_user u
  where lower(u.email) = lower(btrim(p_email))
    and u.deleted_at is null;

  if account_id is null then
    return;
  end if;

  perform app.log_failed_sign_in(account_id, null);
end
$$;

-- ---------------------------------------------------------------------------
-- 5. End a person's open sessions
-- ---------------------------------------------------------------------------
-- Used when a manager resets a person's two-step verification: without it, a
-- browser that is already signed in (say on a stolen laptop) would keep its
-- full access. Removing the sessions means no browser of theirs can renew
-- its sign-in; a page that is open stops working within a few minutes, when
-- its short-lived pass runs out. Only for a person the asker manages.
create function app.end_sessions_of(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not app.can_manage_user(p_user_id) then
    raise exception 'You do not manage this user';
  end if;

  delete from auth.sessions where user_id = p_user_id;
end
$$;

-- A new function can be run by everyone until that right is taken away, so
-- take it away from all six, then give the app's role the five it calls.
-- app.log_failed_sign_in stays closed: only the functions above use it.
revoke execute on function
  app.staff_email_exists(text),
  app.mark_invite_resent(uuid),
  app.log_failed_sign_in(uuid, uuid),
  app.record_sign_in_event(text),
  app.record_failed_sign_in(text),
  app.end_sessions_of(uuid)
  from public, anon, authenticated;

grant execute on function
  app.staff_email_exists(text),
  app.mark_invite_resent(uuid),
  app.record_sign_in_event(text),
  app.record_failed_sign_in(text),
  app.end_sessions_of(uuid)
  to authenticated;
