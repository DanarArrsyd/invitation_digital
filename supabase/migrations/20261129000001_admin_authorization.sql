-- Provision current operators' auth.users.raw_app_meta_data first.
-- Protect an existing installation against rolling out without an operator.
do $$
begin
  if exists (select 1 from auth.users) and not exists (
    select 1
    from auth.users
    where raw_app_meta_data ->> 'temuraya_role' = 'admin'
      and not coalesce(is_anonymous, false)
  ) then
    raise exception 'Tetapkan role admin Temuraya untuk operator yang sudah diverifikasi sebelum migrasi.';
  end if;
end;
$$;

create schema if not exists temuraya_private;
revoke all on schema temuraya_private from public, anon;
grant usage on schema temuraya_private to authenticated;

create function temuraya_private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from auth.users
    where id = (select auth.uid())
      and raw_app_meta_data ->> 'temuraya_role' = 'admin'
      and not coalesce(is_anonymous, false)
  );
$$;

revoke all on function temuraya_private.is_admin() from public, anon;
grant execute on function temuraya_private.is_admin() to authenticated;

alter policy themes_admin_all on public.themes
  using ((select temuraya_private.is_admin())) with check ((select temuraya_private.is_admin()));
alter policy invitations_admin_all on public.invitations
  using ((select temuraya_private.is_admin())) with check ((select temuraya_private.is_admin()));
alter policy invitation_people_admin_all on public.invitation_people
  using ((select temuraya_private.is_admin())) with check ((select temuraya_private.is_admin()));
alter policy invitation_events_admin_all on public.invitation_events
  using ((select temuraya_private.is_admin())) with check ((select temuraya_private.is_admin()));
alter policy invitation_stories_admin_all on public.invitation_stories
  using ((select temuraya_private.is_admin())) with check ((select temuraya_private.is_admin()));
alter policy gallery_items_admin_all on public.gallery_items
  using ((select temuraya_private.is_admin())) with check ((select temuraya_private.is_admin()));
alter policy gift_accounts_admin_all on public.gift_accounts
  using ((select temuraya_private.is_admin())) with check ((select temuraya_private.is_admin()));
alter policy wishes_admin_all on public.wishes
  using ((select temuraya_private.is_admin())) with check ((select temuraya_private.is_admin()));
alter policy guests_admin_all on public.guests
  using ((select temuraya_private.is_admin())) with check ((select temuraya_private.is_admin()));
alter policy rsvps_admin_all on public.rsvps
  using ((select temuraya_private.is_admin())) with check ((select temuraya_private.is_admin()));
alter policy package_offers_admin_all on public.package_offers
  using ((select temuraya_private.is_admin())) with check ((select temuraya_private.is_admin()));
alter policy site_settings_admin_all on public.site_settings
  using ((select temuraya_private.is_admin())) with check ((select temuraya_private.is_admin()));

alter policy analytics_events_admin_select on public.analytics_events
  using ((select temuraya_private.is_admin()));
alter policy analytics_daily_admin_select on public.analytics_daily
  using ((select temuraya_private.is_admin()));
alter policy invitation_deletion_jobs_admin_select on public.invitation_deletion_jobs
  using ((select temuraya_private.is_admin()));

alter policy invitation_media_admin_insert on storage.objects
  with check (bucket_id = 'invitation-media' and (select temuraya_private.is_admin()));
alter policy invitation_media_admin_update on storage.objects
  using (bucket_id = 'invitation-media' and (select temuraya_private.is_admin()))
  with check (bucket_id = 'invitation-media' and (select temuraya_private.is_admin()));
alter policy invitation_media_admin_delete on storage.objects
  using (bucket_id = 'invitation-media' and (select temuraya_private.is_admin()));

create or replace function public.queue_invitation_deletion(
  p_invitation_id uuid,
  p_confirmation_slug text
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  target record;
begin
  if not temuraya_private.is_admin() then
    raise exception 'Akses admin diperlukan.';
  end if;

  select slug, status, is_demo into target
  from public.invitations
  where id = p_invitation_id
  for update;

  if not found then
    raise exception 'Undangan tidak ditemukan.';
  end if;
  if target.is_demo then
    raise exception 'Undangan demo tidak dapat dihapus dari sini.';
  end if;
  if target.status = 'published' then
    raise exception 'Tarik undangan dari publik sebelum menghapusnya.';
  end if;
  if target.slug is distinct from p_confirmation_slug then
    raise exception 'Konfirmasi slug tidak cocok.';
  end if;

  insert into public.invitation_deletion_jobs (invitation_id, slug)
  values (p_invitation_id, target.slug);

  delete from public.invitations where id = p_invitation_id;
  return target.slug;
end;
$$;
