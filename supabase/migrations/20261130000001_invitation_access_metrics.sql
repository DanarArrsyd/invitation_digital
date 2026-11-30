alter table public.analytics_events add column access_bucket timestamptz;
create unique index analytics_events_access_bucket_idx
  on public.analytics_events(invitation_id, access_bucket, event_type, session_id)
  where access_bucket is not null;

create function public.record_visible_invitation_access(
  p_invitation_id uuid, p_session_id uuid, p_event_type text
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_invitation public.invitations%rowtype;
  v_now timestamptz;
begin
  if p_session_id is null or p_event_type is null or p_event_type not in ('visible_visit', 'visible_cover') then
    return false;
  end if;

  select * into v_invitation from public.invitations where id = p_invitation_id for share;
  v_now := clock_timestamp();
  if not found or v_invitation.is_demo or v_invitation.status <> 'published'
    or v_invitation.expires_at <= v_now then return false; end if;

  insert into public.analytics_events(invitation_id, event_type, session_id, access_bucket, created_at)
  values (p_invitation_id, p_event_type, p_session_id::text,
    date_bin(interval '30 minutes', v_now, timestamptz '2000-01-01 00:00:00+00'), v_now)
  on conflict (invitation_id, access_bucket, event_type, session_id)
    where access_bucket is not null do nothing;
  return found;
end;
$$;
revoke all on function public.record_visible_invitation_access(uuid, uuid, text) from public, anon, authenticated, service_role;
grant execute on function public.record_visible_invitation_access(uuid, uuid, text) to service_role;

create function public.get_invitation_access_report(p_invitation_id uuid, p_days integer default 7)
returns table (title text, day date, visits bigint, browsers bigint, cover_opens bigint)
language plpgsql stable security definer set search_path = ''
as $$
declare
  v_title text;
  v_today date := (statement_timestamp() at time zone 'Asia/Jakarta')::date;
  v_from date;
begin
  if p_days is null or p_days not in (7, 30) then return; end if;
  if not temuraya_private.is_admin() and not temuraya_private.owns_checkout_portal_invitation(p_invitation_id) then return; end if;

  select i.title into v_title from public.invitations i
  where i.id = p_invitation_id and not i.is_demo and i.package_key = 'grand';
  if not found then return; end if;

  v_from := v_today - (p_days - 1);
  return query
  with measured as (
    select (e.created_at at time zone 'Asia/Jakarta')::date as date_key,
      count(*) filter (where e.event_type = 'visible_visit') as visit_count,
      count(distinct e.session_id) filter (where e.event_type = 'visible_visit') as browser_count,
      count(*) filter (where e.event_type = 'visible_cover') as cover_count
    from public.analytics_events e
    where e.invitation_id = p_invitation_id and e.event_type in ('visible_visit', 'visible_cover')
      and e.created_at >= (v_from::timestamp at time zone 'Asia/Jakarta')
      and e.created_at < ((v_today + 1)::timestamp at time zone 'Asia/Jakarta')
    group by (e.created_at at time zone 'Asia/Jakarta')::date
  )
  select v_title, v_from + g.offset_day, coalesce(m.visit_count, 0),
    coalesce(m.browser_count, 0), coalesce(m.cover_count, 0)
  from generate_series(0, p_days - 1) as g(offset_day)
  left join measured m on m.date_key = v_from + g.offset_day
  order by g.offset_day;
end;
$$;
revoke all on function public.get_invitation_access_report(uuid, integer) from public, anon, authenticated, service_role;
grant execute on function public.get_invitation_access_report(uuid, integer) to authenticated;

-- Keep the existing UTC archive and lifetime totals across both collection methods.
create or replace function public.archive_old_analytics_events()
returns bigint
language plpgsql
security definer
set search_path = ''
set timezone = 'UTC'
as $$
declare
  archived_rows bigint;
begin
  with retired as (
    delete from public.analytics_events
    where created_at < (current_date - 90)
    returning invitation_id, event_type, session_id,
      (created_at at time zone 'UTC')::date as day
  ), daily as (
    select invitation_id, day,
      count(*) filter (where event_type in ('invitation_open', 'visible_visit')) as total_opens,
      count(distinct session_id) filter (where event_type in ('invitation_open', 'visible_visit')) as unique_daily_visitors,
      count(*) filter (where event_type in ('cover_opened', 'visible_cover')) as cover_opened
    from retired
    group by invitation_id, day
  ), saved as (
    insert into public.analytics_daily
      (invitation_id, day, total_opens, unique_daily_visitors, cover_opened)
    select invitation_id, day, total_opens, unique_daily_visitors, cover_opened
    from daily
    on conflict (invitation_id, day) do update set
      total_opens = public.analytics_daily.total_opens + excluded.total_opens,
      unique_daily_visitors = public.analytics_daily.unique_daily_visitors + excluded.unique_daily_visitors,
      cover_opened = public.analytics_daily.cover_opened + excluded.cover_opened
    returning 1
  )
  select count(*) into archived_rows from retired;

  return archived_rows;
end;
$$;

revoke all on function public.archive_old_analytics_events() from public, anon, authenticated;

create or replace function public.get_invitation_analytics_summary(p_invitation_id uuid)
returns table (total_opens bigint, unique_daily_visitors bigint, cover_opened bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  with archived as (
    select coalesce(sum(d.total_opens), 0) as opens,
      coalesce(sum(d.unique_daily_visitors), 0) as visitors,
      coalesce(sum(d.cover_opened), 0) as covers
    from public.analytics_daily d
    where d.invitation_id = p_invitation_id
  ), recent_days as (
    select (e.created_at at time zone 'UTC')::date as day,
      count(*) filter (where e.event_type in ('invitation_open', 'visible_visit')) as opens,
      count(distinct e.session_id) filter (where e.event_type in ('invitation_open', 'visible_visit')) as visitors,
      count(*) filter (where e.event_type in ('cover_opened', 'visible_cover')) as covers
    from public.analytics_events e
    where e.invitation_id = p_invitation_id
    group by (e.created_at at time zone 'UTC')::date
  ), recent as (
    select coalesce(sum(opens), 0) as opens,
      coalesce(sum(visitors), 0) as visitors,
      coalesce(sum(covers), 0) as covers
    from recent_days
  )
  select archived.opens + recent.opens,
    archived.visitors + recent.visitors,
    archived.covers + recent.covers
  from archived cross join recent;
$$;

revoke all on function public.get_invitation_analytics_summary(uuid) from public, anon;
grant execute on function public.get_invitation_analytics_summary(uuid) to authenticated;


-- Return the entitlement with each portal order, avoiding a read per invitation.
drop function public.list_checkout_portal_orders(integer);
create function public.list_checkout_portal_orders(p_offset integer default 0)
returns table (
  order_id uuid, template_name text, created_at timestamptz, invitation_id uuid, invitation_title text,
  public_slug text, has_access_analytics boolean, stage text
)
language sql
stable
security definer
set search_path = ''
as $$
  select o.id, o.template_name, o.created_at, i.id, i.title,
    case when i.status = 'published' and (i.expires_at is null or i.expires_at > now()) and not i.is_demo
      then i.slug end,
    coalesce(i.package_key = 'grand', false),
    case when i.id is null then 'ready'
      when i.status = 'published' and (i.expires_at is null or i.expires_at > now()) then 'published'
      when i.status in ('archived', 'expired', 'published') then 'closed'
      else 'draft'
    end
  from public.checkout_customers c
  join public.checkout_orders o on o.customer_id = c.id
  join public.checkout_payments p on p.order_id = o.id
  join auth.users u on u.id = c.owner_user_id
  left join public.invitations i on i.id = o.invitation_id
  where c.owner_user_id = (select auth.uid())
    and c.portal_approved_at is not null
    and u.email_confirmed_at is not null
    and lower(u.email) = c.email
    and not coalesce(u.is_anonymous, false)
    and (u.raw_app_meta_data ->> 'temuraya_role') is distinct from 'admin'
  order by o.created_at desc, o.id
  limit 21 offset greatest(0, least(coalesce(p_offset, 0), 200000));
$$;
revoke all on function public.list_checkout_portal_orders(integer) from public, anon, authenticated, service_role;
grant execute on function public.list_checkout_portal_orders(integer) to authenticated;
