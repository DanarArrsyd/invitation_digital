alter table public.checkout_customers
  add column portal_approved_at timestamptz,
  add column portal_claimed_at timestamptz,
  add column portal_approved_by uuid references auth.users(id) on delete set null;

create function public.approve_checkout_portal(p_customer_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not temuraya_private.is_admin() then raise exception 'checkout_forbidden'; end if;

  update public.checkout_customers c
  set portal_approved_at = now(), portal_approved_by = auth.uid()
  where c.id = p_customer_id
    and c.portal_approved_at is null
    and c.owner_user_id is null
    and exists (
      select 1 from public.checkout_orders o
      join public.checkout_payments p on p.order_id = o.id
      where o.customer_id = c.id
    )
    and not exists (
      select 1 from auth.users u
      where lower(u.email) = c.email and u.raw_app_meta_data ->> 'temuraya_role' = 'admin'
    );
  if found then return true; end if;

  return exists (
    select 1 from public.checkout_customers c
    where c.id = p_customer_id and c.portal_approved_at is not null
  );
end;
$$;
revoke all on function public.approve_checkout_portal(uuid) from public, anon, authenticated, service_role;
grant execute on function public.approve_checkout_portal(uuid) to authenticated;

-- Only the server may check eligibility before requesting an email.
create function public.can_request_checkout_portal_code(p_email text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.checkout_customers c
    left join auth.users owner on owner.id = c.owner_user_id
    where c.email = lower(btrim(p_email)) and c.portal_approved_at is not null
      and ((c.owner_user_id is null and c.portal_claimed_at is null) or lower(owner.email) = c.email)
      and not exists (
        select 1 from auth.users u
        where lower(u.email) = c.email and u.raw_app_meta_data ->> 'temuraya_role' = 'admin'
      )
  );
$$;
revoke all on function public.can_request_checkout_portal_code(text) from public, anon, authenticated, service_role;
grant execute on function public.can_request_checkout_portal_code(text) to service_role;

-- Trust the verified Auth record, never a submitted email or customer ID.
create function public.claim_checkout_portal()
returns void
language sql
security definer
set search_path = ''
as $$
  update public.checkout_customers c
  set owner_user_id = u.id, portal_claimed_at = now()
  from auth.users u
  where u.id = (select auth.uid())
    and u.email_confirmed_at is not null
    and not coalesce(u.is_anonymous, false)
    and (u.raw_app_meta_data ->> 'temuraya_role') is distinct from 'admin'
    and c.email = lower(u.email)
    and c.owner_user_id is null
    and c.portal_claimed_at is null
    and c.portal_approved_at is not null;
$$;
revoke all on function public.claim_checkout_portal() from public, anon, authenticated, service_role;
grant execute on function public.claim_checkout_portal() to authenticated;

create function public.list_checkout_portal_orders(p_offset integer default 0)
returns table (
  order_id uuid, template_name text, created_at timestamptz, invitation_id uuid, invitation_title text,
  public_slug text, stage text
)
language sql
stable
security definer
set search_path = ''
as $$
  select o.id, o.template_name, o.created_at, i.id, i.title,
    case when i.status = 'published' and (i.expires_at is null or i.expires_at > now()) and not i.is_demo
      then i.slug end,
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
