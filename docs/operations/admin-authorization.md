# Admin authorization rollout

The application and Supabase policies authorize operators using
`auth.users.raw_app_meta_data.temuraya_role = 'admin'`. The app reads the
current Auth record and database policies read the current value through a
private helper. Customer accounts receive no admin role. User-editable
metadata has no effect on authorization.

## Prepare and verify on staging

1. Use an isolated Supabase project. Back up the database and Storage
   independently and test restoring them to a separate target. Verify media
   attached to a known synthetic invitation after restore and reconcile the
   row and file counts. Record the restore result and keep credentials out of
   the audit.
2. In Auth, identify the UUID of each verified operator. Provision exactly
   those identities, using the Auth Admin API or a privileged SQL session.
   Use the UUID of a verified operator in place of the sample below and
   confirm that exactly one row is affected per intended assignment.

   ```sql
   update auth.users
   set raw_app_meta_data = jsonb_set(
     coalesce(raw_app_meta_data, '{}'::jsonb),
     '{temuraya_role}',
     '"admin"'::jsonb
   )
   where id = '00000000-0000-4000-8000-000000000001'::uuid
     and email_confirmed_at is not null
     and not coalesce(is_anonymous, false)
   returning id;
   ```

3. Apply `20261129000001_admin_authorization.sql`, then roll out the app.
   The migration aborts on projects with Auth users and no provisioned admin.
   Empty projects can migrate before provisioning their first operator.
4. Verify existing admin login, access to a draft, a settings update and a
   media upload in staging. Check that a second account without the role
   cannot open admin, read the draft, change settings or access
   the deletion queue. Check a published guest link and the catalogue while
   signed out. Revoke the staging operator's role and verify that the active
   session loses admin access.

## Release and recovery

Repeat the verified process on production after the production rollout is
authorized. Keep new customer authentication disabled until both the
database migration and application are active and the smoke checks pass.

For an operator lockout, verify the correct Auth UUID and reapply the role
assignment. Keep the restrictive database policies in place during an
application rollback. To revoke access, remove only the `temuraya_role`
key using the Auth Admin API or a privileged update. Other app metadata can
have independent uses.
