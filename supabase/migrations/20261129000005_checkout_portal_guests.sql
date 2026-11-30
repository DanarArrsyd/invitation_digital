alter table public.guests
  add column phone_number text check (phone_number ~ '^[1-9][0-9]{7,14}$'),
  add column category text check (category in ('family', 'friends', 'work', 'other'));

create table temuraya_private.checkout_guest_audit (
  id bigint generated always as identity primary key,
  invitation_id uuid not null,
  guest_id uuid not null,
  actor_user_id uuid references auth.users(id) on delete set null,
  action text not null check (action in ('insert', 'update', 'delete')),
  created_at timestamptz not null default now()
);
revoke all on temuraya_private.checkout_guest_audit from public, anon, authenticated, service_role;

create function temuraya_private.audit_checkout_guest()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  target public.guests%rowtype;
begin
  target := case when tg_op = 'DELETE' then old else new end;
  if exists (select 1 from public.checkout_orders o where o.invitation_id = target.invitation_id) then
    insert into temuraya_private.checkout_guest_audit(invitation_id, guest_id, actor_user_id, action)
    values (target.invitation_id, target.id, auth.uid(), lower(tg_op));
  end if;
  return null;
end;
$$;
revoke all on function temuraya_private.audit_checkout_guest() from public, anon, authenticated, service_role;
create trigger audit_checkout_guest
after insert or update or delete on public.guests
for each row execute function temuraya_private.audit_checkout_guest();

create function temuraya_private.owns_checkout_portal_invitation(p_invitation_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.checkout_orders o
    join public.checkout_payments p on p.order_id = o.id
    join public.checkout_customers c on c.id = o.customer_id
    join auth.users u on u.id = c.owner_user_id
    join public.invitations i on i.id = o.invitation_id
    where o.invitation_id = p_invitation_id
      and not i.is_demo
      and c.owner_user_id = (select auth.uid())
      and c.portal_approved_at is not null
      and lower(u.email) = c.email
      and u.email_confirmed_at is not null
      and not coalesce(u.is_anonymous, false)
      and (u.raw_app_meta_data ->> 'temuraya_role') is distinct from 'admin'
  );
$$;
revoke all on function temuraya_private.owns_checkout_portal_invitation(uuid) from public, anon, authenticated, service_role;

create function public.list_checkout_portal_guests(
  p_invitation_id uuid, p_search text default '', p_category text default null, p_offset integer default 0
)
returns table (invitation_title text, guests jsonb)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not temuraya_private.owns_checkout_portal_invitation(p_invitation_id) then
    raise exception 'checkout_forbidden';
  end if;
  return query
  select i.title, coalesce((
    select jsonb_agg(to_jsonb(g) order by lower(g.display_name), g.id)
    from (
      select guest.id, guest.display_name, guest.phone_number, guest.category, guest.notes
      from public.guests guest
      where guest.invitation_id = i.id
        and (p_category is null or guest.category = p_category)
        and strpos(lower(guest.display_name), lower(left(coalesce(p_search, ''), 100))) > 0
      order by lower(guest.display_name), guest.id
      limit 21 offset greatest(0, least(coalesce(p_offset, 0), 200000))
    ) g
  ), '[]'::jsonb)
  from public.invitations i
  where i.id = p_invitation_id;
end;
$$;
revoke all on function public.list_checkout_portal_guests(uuid, text, text, integer) from public, anon, authenticated, service_role;
grant execute on function public.list_checkout_portal_guests(uuid, text, text, integer) to authenticated;

create function public.save_checkout_portal_guest(
  p_invitation_id uuid, p_guest_id uuid, p_display_name text, p_phone_number text, p_category text, p_notes text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text := btrim(regexp_replace(p_display_name, '[[:space:]]+', ' ', 'g'));
  v_notes text := nullif(btrim(p_notes), '');
  v_duplicate uuid;
  v_id uuid;
begin
  if not temuraya_private.owns_checkout_portal_invitation(p_invitation_id) then
    raise exception 'checkout_forbidden';
  end if;
  if v_name is null or char_length(v_name) not between 1 and 200 or char_length(v_notes) > 300
    or (p_phone_number is not null and p_phone_number !~ '^[1-9][0-9]{7,14}$')
    or (p_category is not null and p_category not in ('family', 'friends', 'work', 'other')) then
    raise exception 'guest_invalid';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_invitation_id::text, 5));
  select g.id into v_duplicate
  from public.guests g
  where g.invitation_id = p_invitation_id and g.id is distinct from p_guest_id
    and lower(g.display_name) = lower(v_name)
    and g.phone_number is not distinct from p_phone_number
    and g.category is not distinct from p_category
    and g.notes is not distinct from v_notes
  order by g.id limit 1;
  if found then
    if p_guest_id is null then return v_duplicate; end if;
    raise exception 'guest_duplicate';
  end if;

  if p_guest_id is null then
    insert into public.guests(invitation_id, display_name, token, phone_number, category, notes)
    values (p_invitation_id, v_name, gen_random_uuid()::text, p_phone_number, p_category, v_notes)
    returning id into v_id;
  else
    update public.guests
      set display_name = v_name, phone_number = p_phone_number, category = p_category, notes = v_notes
      where id = p_guest_id and invitation_id = p_invitation_id
      returning id into v_id;
    if not found then raise exception 'guest_missing'; end if;
  end if;
  return v_id;
end;
$$;
revoke all on function public.save_checkout_portal_guest(uuid, uuid, text, text, text, text) from public, anon, authenticated, service_role;
grant execute on function public.save_checkout_portal_guest(uuid, uuid, text, text, text, text) to authenticated;

create function public.delete_checkout_portal_guest(p_invitation_id uuid, p_guest_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not temuraya_private.owns_checkout_portal_invitation(p_invitation_id) then
    raise exception 'checkout_forbidden';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(p_invitation_id::text, 5));
  delete from public.guests where id = p_guest_id and invitation_id = p_invitation_id;
  return found;
end;
$$;
revoke all on function public.delete_checkout_portal_guest(uuid, uuid) from public, anon, authenticated, service_role;
grant execute on function public.delete_checkout_portal_guest(uuid, uuid) to authenticated;
