# Making the first Admin

StaffHub has no sign-up page: every person is invited by an Admin or a Branch Manager. The very first Admin therefore has to be made by hand, once per Supabase project. After that, everyone else is invited from the Users page.

Do this as the project owner, in the Supabase dashboard. Use your own work email. Never paste a password or key into chat or a commit.

## Before you start
- Both migrations are applied (`npm run db:deploy` says there is nothing left to apply).
- The app has its variables, including `BRANCH_COOKIE_SECRET` (`environment-variables.md`).
- The auth settings and email templates in `supabase/config.toml` have been pushed, so the invitation email links to StaffHub.

## Steps
1. Supabase dashboard, **Authentication**, **Users**, **Add user**, **Send invitation**. Type your work email. Supabase sends the invitation email.
2. Before opening the email, open the **SQL editor** and run the two statements below with your own name and email. Do not save the query.

   ```sql
   -- The StaffHub account for the sign-in Supabase has just made.
   insert into public.staff_user (id, full_name, email, status)
   select id, 'Your Name', email, 'INVITED'
     from auth.users
    where email = 'you@example.com';

   -- An Admin works across every branch, so the branch is empty.
   insert into public.user_branch_role (user_id, branch_id, role)
   select id, null, 'ADMIN'
     from auth.users
    where email = 'you@example.com';
   ```

   Each should answer "1 row". "0 rows" means the email does not match the invitation: check the spelling.
3. Open the invitation email, choose a password, and set up your authenticator app. StaffHub then signs you out once and asks you to sign in with the new app, which marks the account active.
4. On the home page you should see "Admin · all branches". Add the first branch on the **Branches** page, then invite people on the **Users** page.

## If it goes wrong
- **The link has expired** (24 hours, or it was used once already): remove the half-made account and start again from step 1. The order matters, because each row points at the one after it and the database refuses any other order. In the SQL editor, with your own email:

  ```sql
  -- 1. The role first: it points at the StaffHub account.
  delete from public.user_branch_role
   where user_id = (select id from auth.users where email = 'you@example.com');

  -- 2. Then the StaffHub account: it points at the sign-in.
  delete from public.staff_user
   where email = 'you@example.com';
  ```

  Each should answer "1 row". Then delete the user under Authentication, Users. The audit log keeps a record of both deletions. Only do this for an account that never finished setup.
- **The email opens the wrong address.** The link always opens the live address in `site_url` (`supabase/config.toml`). To finish setup on your own machine, start `npm run dev` first, copy the link from the email without opening it, and swap the start of it for `http://localhost:3000`, keeping everything from `/auth/confirm` onwards.
- **The email looks like Supabase's own, not StaffHub's:** `supabase/config.toml` has not been pushed. That email's link is used up the moment it is opened, wherever it lands. Push the config, then remove the account as above and start again.
- **"Your account has no access to StaffHub yet"** after signing in: step 2 was skipped or answered "0 rows". Run it now.
- **The only Admin loses their authenticator app:** another Admin resets it from the user's page. With no other Admin, remove the factor under Authentication, Users, in the Supabase dashboard, then sign in and set it up again. Invite a second Admin early so this never depends on the dashboard.

## Why by hand
The app can only invite when an Admin is signed in, and the database refuses anyone who is not already a user. Letting the first visitor become the Admin would be a hole, so the first row is made by the one person who already controls the database.
