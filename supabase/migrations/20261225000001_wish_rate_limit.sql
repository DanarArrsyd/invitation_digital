-- Limit public wishes in the database, like public RSVPs. Apply this before
-- deploying the application version that writes request_session_id.
alter table public.wishes add column request_session_id uuid;

-- The anon policy exposes visible wishes, so keep the browser session out of it.
revoke select on public.wishes from anon;
grant select (id, invitation_id, guest_id, guest_name, message, is_visible, created_at, updated_at)
  on public.wishes to anon;

create index wishes_invitation_created_idx on public.wishes (invitation_id, created_at desc);

create or replace function public.enforce_invitation_wish_access()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  invitation_row public.invitations%rowtype;
begin
  -- The row lock also serializes the counts below per invitation.
  select i.* into invitation_row
  from public.invitations i
  where i.id = new.invitation_id
  for no key update;
  if not found then return new; end if;

  if invitation_row.is_demo or invitation_row.status <> 'published'
    or invitation_row.expires_at <= clock_timestamp()
    or invitation_row.package_key = 'intimate'
    or invitation_row.settings->'features'->'wishes' is distinct from 'true'::jsonb then
    raise exception 'Ucapan tidak tersedia untuk undangan ini.';
  end if;

  if new.guest_id is not null then
    if (select count(*) from public.wishes w
      where w.invitation_id = new.invitation_id and w.guest_id = new.guest_id
        and w.created_at > now() - interval '10 minutes') >= 5 then
      raise exception 'wish_rate_limit';
    end if;
  elsif (select count(*) from public.wishes w
      where w.invitation_id = new.invitation_id and w.guest_id is null
        and w.created_at > now() - interval '1 minute') >= 60
    or (new.request_session_id is not null and (select count(*) from public.wishes w
      where w.invitation_id = new.invitation_id and w.guest_id is null
        and w.request_session_id = new.request_session_id
        and w.created_at > now() - interval '10 minutes') >= 5) then
    raise exception 'wish_rate_limit';
  end if;
  return new;
end;
$$;
