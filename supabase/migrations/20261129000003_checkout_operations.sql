alter table public.checkout_orders
  add column invitation_id uuid unique references public.invitations(id) on delete restrict;

create function public.create_checkout_invitation(p_order_id uuid, p_title text, p_settings jsonb)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.checkout_orders%rowtype;
  v_invitation_id uuid;
begin
  if not temuraya_private.is_admin() then raise exception using message = 'checkout_forbidden'; end if;

  select * into v_order from public.checkout_orders where id = p_order_id for update;
  if not found then raise exception using message = 'checkout_order_missing'; end if;
  if v_order.invitation_id is not null then return v_order.invitation_id; end if;
  if not exists (select 1 from public.checkout_payments where order_id = p_order_id) then
    raise exception using message = 'checkout_payment_required';
  end if;
  if p_title is null or char_length(btrim(p_title)) not between 1 and 200
     or jsonb_typeof(p_settings) is distinct from 'object' then
    raise exception using message = 'checkout_invitation_invalid';
  end if;

  v_invitation_id := gen_random_uuid();
  insert into public.invitations (id, type, title, slug, theme_id, package_key, status, settings, created_by)
    values (v_invitation_id, v_order.event_type, btrim(p_title), 'undangan-' || v_invitation_id::text,
      v_order.theme_id, 'grand', 'draft', p_settings, auth.uid());
  update public.checkout_orders set invitation_id = v_invitation_id where id = p_order_id;
  return v_invitation_id;
end;
$$;
revoke all on function public.create_checkout_invitation(uuid, text, jsonb) from public, anon, authenticated, service_role;
grant execute on function public.create_checkout_invitation(uuid, text, jsonb) to authenticated;

create function temuraya_private.reject_order_demo()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.is_demo and exists (select 1 from public.checkout_orders where invitation_id = new.id) then
    raise exception 'Undangan pesanan tidak bisa dijadikan demo.';
  end if;
  return new;
end;
$$;
create trigger reject_order_demo before update of is_demo on public.invitations
  for each row when (old.is_demo is distinct from new.is_demo)
  execute function temuraya_private.reject_order_demo();

create view public.admin_checkout_queue
with (security_invoker = true)
as
select
  o.id,
  o.customer_id,
  c.full_name as customer_name,
  o.created_at,
  o.template_name,
  o.price_idr,
  p.amount_idr as verified_amount_idr,
  case
    when p.order_id is null then 'payment'
    when o.invitation_id is null then 'ready'
    when i.status = 'published' and (i.expires_at is null or i.expires_at > now()) then 'published'
    when i.status in ('expired', 'archived', 'published') then 'closed'
    else 'draft'
  end as stage
from public.checkout_orders o
join public.checkout_customers c on c.id = o.customer_id
left join public.checkout_payments p on p.order_id = o.id
left join public.invitations i on i.id = o.invitation_id
where (select temuraya_private.is_admin());

revoke all on public.admin_checkout_queue from public, anon, authenticated, service_role;
grant select on public.admin_checkout_queue to authenticated;

create function public.get_admin_checkout_summary()
returns table (
  total_orders bigint, awaiting_payment bigint, ready_orders bigint, draft_invitations bigint,
  published_invitations bigint, closed_invitations bigint, verified_total_idr bigint
)
language sql
stable
security invoker
set search_path = ''
as $$
  select count(*),
    count(*) filter (where stage = 'payment'),
    count(*) filter (where stage = 'ready'),
    count(*) filter (where stage = 'draft'),
    count(*) filter (where stage = 'published'),
    count(*) filter (where stage = 'closed'),
    coalesce(sum(verified_amount_idr), 0)
  from public.admin_checkout_queue
  having (select temuraya_private.is_admin());
$$;
revoke all on function public.get_admin_checkout_summary() from public, anon, authenticated, service_role;
grant execute on function public.get_admin_checkout_summary() to authenticated;
