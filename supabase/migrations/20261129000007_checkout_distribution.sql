create table temuraya_private.distribution_templates (
  invitation_id uuid primary key references public.invitations(id) on delete cascade,
  template text not null,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);
create table temuraya_private.distribution_guest_state (
  guest_id uuid primary key references public.guests(id) on delete cascade,
  opened_at timestamptz,
  sent_at timestamptz
);
create table temuraya_private.distribution_events (
  id bigint generated always as identity primary key,
  invitation_id uuid not null,
  guest_id uuid not null,
  actor_user_id uuid references auth.users(id) on delete set null,
  action text not null check (action in ('open', 'mark', 'undo')),
  created_at timestamptz not null default now()
);
revoke all on temuraya_private.distribution_templates, temuraya_private.distribution_guest_state,
  temuraya_private.distribution_events from public, anon, authenticated, service_role;

create function temuraya_private.can_manage_checkout_distribution(p_invitation_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select temuraya_private.owns_checkout_portal_invitation(p_invitation_id)
    or (temuraya_private.is_admin() and exists (
      select 1 from public.checkout_orders o
      join public.invitations i on i.id = o.invitation_id
      where o.invitation_id = p_invitation_id and not i.is_demo
    ));
$$;
revoke all on function temuraya_private.can_manage_checkout_distribution(uuid) from public, anon, authenticated, service_role;

create function public.list_checkout_distribution(p_invitation_id uuid, p_offset integer default 0)
returns table (
  title text, slug text, published_at timestamptz, is_live boolean, event_date date,
  event_location text, template text, guests jsonb, rsvp jsonb
)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not temuraya_private.can_manage_checkout_distribution(p_invitation_id) then raise exception 'checkout_forbidden'; end if;

  return query select i.title, case when live.active then i.slug end, i.published_at, live.active,
    coalesce(event.event_date, i.event_date), coalesce(event.location, nullif(btrim(i.venue_summary), '')),
    t.template, coalesce((
      select jsonb_agg(to_jsonb(g) order by lower(g.display_name), g.id) from (
        select guest.id, guest.display_name, guest.phone_number,
          case when live.active then guest.token end as token, state.opened_at, state.sent_at, r.attendance
        from public.guests guest
        left join temuraya_private.distribution_guest_state state on state.guest_id = guest.id
        left join public.rsvps r on r.guest_id = guest.id and r.invitation_id = i.id and r.superseded_at is null
        where guest.invitation_id = i.id
        order by lower(guest.display_name), guest.id
        limit 21 offset greatest(0, least(coalesce(p_offset, 0), 200000))
      ) g
    ), '[]'::jsonb),
    (select jsonb_build_object(
      'attending', count(*) filter (where r.guest_id is not null and r.attendance = 'attending'),
      'not_attending', count(*) filter (where r.guest_id is not null and r.attendance = 'not_attending'),
      'unlinked', count(*) filter (where r.guest_id is null)
    ) from public.rsvps r where r.invitation_id = i.id and r.superseded_at is null)
  from public.invitations i
  cross join lateral (select i.status = 'published' and (i.expires_at is null or i.expires_at > now()) as active) live
  left join temuraya_private.distribution_templates t on t.invitation_id = i.id
  left join lateral (
    select e.event_date, coalesce(nullif(btrim(e.venue_name), ''), nullif(btrim(e.address), '')) as location
    from public.invitation_events e where e.invitation_id = i.id order by e.sort_order, e.event_date, e.id limit 1
  ) event on true
  where i.id = p_invitation_id;
end;
$$;
revoke all on function public.list_checkout_distribution(uuid, integer) from public, anon, authenticated, service_role;
grant execute on function public.list_checkout_distribution(uuid, integer) to authenticated;

create function public.save_checkout_distribution_template(p_invitation_id uuid, p_template text)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if not temuraya_private.can_manage_checkout_distribution(p_invitation_id) then raise exception 'checkout_forbidden'; end if;

  if p_template is null then
    delete from temuraya_private.distribution_templates where invitation_id = p_invitation_id;
    return;
  end if;
  if char_length(p_template) > 1500 or strpos(p_template, '{invitation_link}') = 0
    or regexp_replace(p_template, '[{](guest_name|event_name|event_date|event_location|invitation_link)[}]', '', 'g') ~ '[{}]' then
    raise exception 'distribution_template_invalid';
  end if;
  insert into temuraya_private.distribution_templates(invitation_id, template, updated_by)
  values (p_invitation_id, p_template, auth.uid())
  on conflict (invitation_id) do update set template = excluded.template, updated_by = excluded.updated_by, updated_at = now();
end;
$$;
revoke all on function public.save_checkout_distribution_template(uuid, text) from public, anon, authenticated, service_role;
grant execute on function public.save_checkout_distribution_template(uuid, text) to authenticated;

create function public.record_checkout_distribution(
  p_invitation_id uuid, p_guest_id uuid, p_action text
)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_invitation public.invitations%rowtype;
  v_guest public.guests%rowtype;
  v_state temuraya_private.distribution_guest_state%rowtype;
  v_now timestamptz;
begin
  if not temuraya_private.can_manage_checkout_distribution(p_invitation_id) then raise exception 'checkout_forbidden'; end if;
  if p_action is null or p_action not in ('open', 'mark', 'undo') then raise exception 'distribution_invalid'; end if;
  select * into v_invitation from public.invitations where id = p_invitation_id for share;
  if not found then raise exception 'distribution_unavailable'; end if;
  v_now := clock_timestamp();
  if p_action <> 'undo' and (v_invitation.status <> 'published' or v_invitation.expires_at <= v_now) then
    raise exception 'distribution_unavailable';
  end if;
  select * into v_guest from public.guests where id = p_guest_id and invitation_id = p_invitation_id for share;
  if not found or (p_action = 'open' and v_guest.phone_number is null) then raise exception 'distribution_guest_missing'; end if;

  insert into temuraya_private.distribution_guest_state(guest_id) values (p_guest_id) on conflict do nothing;
  select * into v_state from temuraya_private.distribution_guest_state where guest_id = p_guest_id for update;
  if p_action = 'open' then
    if v_state.opened_at > v_now - interval '5 seconds' then return; end if;
    update temuraya_private.distribution_guest_state set opened_at = v_now where guest_id = p_guest_id;
  elsif p_action = 'mark' then
    if v_state.sent_at is not null then return; end if;
    update temuraya_private.distribution_guest_state set sent_at = v_now where guest_id = p_guest_id;
  else
    if v_state.sent_at is null then return; end if;
    update temuraya_private.distribution_guest_state set sent_at = null where guest_id = p_guest_id;
  end if;
  insert into temuraya_private.distribution_events(invitation_id, guest_id, actor_user_id, action, created_at)
  values (p_invitation_id, p_guest_id, auth.uid(), p_action, v_now);
end;
$$;
revoke all on function public.record_checkout_distribution(uuid, uuid, text) from public, anon, authenticated, service_role;
grant execute on function public.record_checkout_distribution(uuid, uuid, text) to authenticated;

create function public.get_checkout_distribution_preview(p_invitation_id uuid, p_guest_id uuid)
returns table (slug text, token text)
language sql stable security definer set search_path = ''
as $$
  select i.slug, g.token
  from public.invitations i join public.guests g on g.invitation_id = i.id
  where i.id = p_invitation_id and g.id = p_guest_id
    and i.status = 'published' and (i.expires_at is null or i.expires_at > now())
    and temuraya_private.can_manage_checkout_distribution(p_invitation_id);
$$;
revoke all on function public.get_checkout_distribution_preview(uuid, uuid) from public, anon, authenticated, service_role;
grant execute on function public.get_checkout_distribution_preview(uuid, uuid) to authenticated;
