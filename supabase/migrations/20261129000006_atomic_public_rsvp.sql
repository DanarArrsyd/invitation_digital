alter table public.rsvps
  add column superseded_at timestamptz,
  add column request_session_id uuid;

alter table public.rsvps disable trigger set_rsvps_updated_at;

-- Keep historical rows. Only the most recently edited response is active.
with ranked as (
  select id, row_number() over (
    partition by invitation_id, guest_id order by updated_at desc, created_at desc, id desc
  ) as position
  from public.rsvps where guest_id is not null
)
update public.rsvps r
set superseded_at = now()
from ranked where ranked.id = r.id and ranked.position > 1;

alter table public.rsvps enable trigger set_rsvps_updated_at;

create unique index rsvps_active_guest_idx on public.rsvps (invitation_id, guest_id)
  where guest_id is not null and superseded_at is null;
create index rsvps_recent_unlinked_idx on public.rsvps (invitation_id, created_at desc)
  where guest_id is null and superseded_at is null;
alter policy rsvps_admin_all on public.rsvps
  using ((select temuraya_private.is_admin()) and superseded_at is null);

create function public.submit_public_rsvp(
  p_invitation_id uuid, p_guest_token text, p_guest_name text, p_attendance text, p_session_id text
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_invitation public.invitations%rowtype;
  v_guest_id uuid;
  v_guest_name text := nullif(btrim(p_guest_name), '');
  v_session_id uuid;
begin
  select * into v_invitation from public.invitations where id = p_invitation_id for no key update;
  if not found or v_invitation.is_demo or v_invitation.status <> 'published'
    or v_invitation.expires_at <= clock_timestamp()
    or v_invitation.settings->'features'->'rsvp' is distinct from 'true'::jsonb then
    raise exception 'rsvp_unavailable';
  end if;
  if p_attendance is null or p_attendance not in ('attending', 'not_attending') then
    raise exception 'rsvp_invalid';
  end if;

  if nullif(p_guest_token, '') is not null then
    select id, display_name into v_guest_id, v_guest_name from public.guests
    where invitation_id = p_invitation_id and token = p_guest_token for key share;
    if not found then raise exception 'rsvp_invalid_link'; end if;
  else
    if v_guest_name is null or char_length(v_guest_name) > 150 then raise exception 'rsvp_name_required'; end if;
    if p_session_id ~* '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' then
      v_session_id := p_session_id::uuid;
    end if;
    if (select count(*) from public.rsvps
      where invitation_id = p_invitation_id and guest_id is null and superseded_at is null
        and created_at > now() - interval '1 minute') >= 120
      or (v_session_id is not null and (select count(*) from public.rsvps
        where invitation_id = p_invitation_id and guest_id is null and superseded_at is null
          and request_session_id = v_session_id and created_at > now() - interval '10 minutes') >= 5) then
      raise exception 'rsvp_rate_limit';
    end if;
  end if;

  insert into public.rsvps(invitation_id, guest_id, guest_name, attendance, request_session_id)
  values (p_invitation_id, v_guest_id, v_guest_name, p_attendance, v_session_id)
  on conflict (invitation_id, guest_id) where guest_id is not null and superseded_at is null
  do update set attendance = excluded.attendance, guest_name = excluded.guest_name;
  return v_guest_id;
end;
$$;
revoke all on function public.submit_public_rsvp(uuid, text, text, text, text) from public, anon, authenticated, service_role;
grant execute on function public.submit_public_rsvp(uuid, text, text, text, text) to service_role;

create or replace function public.enforce_invitation_wish_access()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  invitation_row public.invitations%rowtype;
begin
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
  return new;
end;
$$;
