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
- **The link has expired** (24 hours, or it was opened twice): delete the user under Authentication, Users, and start again from step 1. The two rows from step 2 must be removed first, because nothing is deleted from the app. Ask Claude Code for the statements instead of guessing.
- **"Your account has no access to StaffHub yet"** after signing in: step 2 was skipped or answered "0 rows". Run it now.
- **The only Admin loses their authenticator app:** another Admin resets it from the user's page. With no other Admin, remove the factor under Authentication, Users, in the Supabase dashboard, then sign in and set it up again. Invite a second Admin early so this never depends on the dashboard.

## Why by hand
The app can only invite when an Admin is signed in, and the database refuses anyone who is not already a user. Letting the first visitor become the Admin would be a hole, so the first row is made by the one person who already controls the database.
