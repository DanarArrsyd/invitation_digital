create table public.checkout_payment_account (
  id boolean primary key default true check (id),
  bank text not null check (char_length(btrim(bank)) between 2 and 80),
  account_number text not null check (account_number ~ '^[0-9]{5,32}$'),
  account_holder text not null check (char_length(btrim(account_holder)) between 2 and 120),
  is_active boolean not null default false,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);
create trigger checkout_payment_account_touch before update on public.checkout_payment_account
for each row execute function public.set_updated_at();

create table public.checkout_customers (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid references auth.users(id) on delete set null,
  full_name text not null check (char_length(btrim(full_name)) between 2 and 120),
  email text not null check (char_length(email) between 3 and 254)
);
create index checkout_customers_email_idx on public.checkout_customers (email);
create index checkout_customers_owner_idx on public.checkout_customers (owner_user_id);

create table public.checkout_orders (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null unique,
  customer_id uuid not null references public.checkout_customers(id) on delete restrict,
  theme_id uuid not null references public.themes(id) on delete restrict,
  template_name text not null,
  event_type text not null check (event_type in ('wedding', 'engagement', 'birthday', 'aqiqah', 'graduation', 'corporate')),
  price_idr integer not null check (price_idr > 0),
  transfer_bank text not null,
  transfer_account_number text not null,
  transfer_account_holder text not null,
  created_at timestamptz not null default now()
);
create index checkout_orders_customer_created_idx on public.checkout_orders (customer_id, created_at desc);
create index checkout_orders_created_idx on public.checkout_orders (created_at desc, id);
create index checkout_orders_theme_idx on public.checkout_orders (theme_id);

create table public.checkout_payments (
  order_id uuid primary key references public.checkout_orders(id) on delete restrict,
  amount_idr integer not null check (amount_idr > 0),
  reference text not null check (char_length(btrim(reference)) between 3 and 120),
  verified_by uuid references auth.users(id) on delete set null,
  verified_at timestamptz not null default now()
);

alter table public.checkout_payment_account enable row level security;
alter table public.checkout_customers enable row level security;
alter table public.checkout_orders enable row level security;
alter table public.checkout_payments enable row level security;
revoke all on public.checkout_payment_account, public.checkout_customers, public.checkout_orders, public.checkout_payments
from public, anon, authenticated, service_role;
grant select on public.checkout_payment_account, public.checkout_customers, public.checkout_orders, public.checkout_payments to authenticated;
grant insert, update on public.checkout_payment_account to authenticated;
grant select on public.checkout_payment_account, public.checkout_customers, public.checkout_orders to service_role;
grant insert on public.checkout_customers, public.checkout_orders to service_role;

create policy checkout_account_admin on public.checkout_payment_account
  to authenticated using ((select temuraya_private.is_admin()))
  with check ((select temuraya_private.is_admin()) and updated_by = (select auth.uid()));
create policy checkout_customers_read on public.checkout_customers for select
  to authenticated using (owner_user_id = (select auth.uid()) or (select temuraya_private.is_admin()));
create policy checkout_orders_read on public.checkout_orders for select
  to authenticated using (
    (select temuraya_private.is_admin()) or exists (
      select 1 from public.checkout_customers c
      where c.id = customer_id and c.owner_user_id = (select auth.uid())
    )
  );
create policy checkout_payments_read on public.checkout_payments for select
  to authenticated using (exists (select 1 from public.checkout_orders o where o.id = order_id));

-- The service-only caller supplies the catalogue price, never a submitted amount.
create function public.create_checkout_order(
  p_submission_id uuid, p_theme_slug text, p_event_type text,
  p_full_name text, p_email text, p_price_idr integer
)
returns table (
  order_id uuid, total_idr integer, transfer_bank text,
  transfer_account_number text, transfer_account_holder text
)
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_customer_id uuid;
  v_email text := lower(btrim(p_email));
  v_full_name text := btrim(p_full_name);
  v_order public.checkout_orders%rowtype;
  v_account public.checkout_payment_account%rowtype;
  v_theme record;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_submission_id::text, 1));
  select o.* into v_order from public.checkout_orders o where o.submission_id = p_submission_id;
  if found then
    if v_order.event_type is distinct from p_event_type or not exists (
      select 1 from public.checkout_customers c, public.themes t
      where c.id = v_order.customer_id and c.email = v_email and c.full_name = v_full_name
        and t.id = v_order.theme_id and t.slug = p_theme_slug
    ) then
      raise exception using message = 'checkout_conflict';
    end if;
  else
    select a.* into v_account from public.checkout_payment_account a where a.is_active;
    if not found then raise exception using message = 'checkout_unavailable'; end if;

    select t.id, t.name into v_theme from public.themes t
    where t.slug = p_theme_slug and t.is_listed and t.is_active and p_event_type = any(t.event_types);
    if not found then raise exception using message = 'checkout_invalid_template'; end if;

    perform pg_advisory_xact_lock(hashtextextended(v_email, 2));
    if (
      select count(*) from public.checkout_orders o join public.checkout_customers c on c.id = o.customer_id
      where c.email = v_email and o.created_at >= now() - interval '1 hour'
    ) >= 5 then
      raise exception using message = 'checkout_rate_limit';
    end if;

    insert into public.checkout_customers (full_name, email) values (v_full_name, v_email)
    returning id into v_customer_id;
    insert into public.checkout_orders (
      submission_id, customer_id, theme_id, template_name, event_type, price_idr,
      transfer_bank, transfer_account_number, transfer_account_holder
    )
    values (
      p_submission_id, v_customer_id, v_theme.id, v_theme.name, p_event_type, p_price_idr,
      v_account.bank, v_account.account_number, v_account.account_holder
    ) returning * into v_order;
  end if;

  return query select v_order.id, v_order.price_idr, v_order.transfer_bank,
    v_order.transfer_account_number, v_order.transfer_account_holder;
end;
$$;
revoke all on function public.create_checkout_order(uuid, text, text, text, text, integer)
from public, anon, authenticated, service_role;
grant execute on function public.create_checkout_order(uuid, text, text, text, text, integer) to service_role;

-- Verify the recorded amount and append one durable operator-attributed receipt.
create function public.verify_checkout_transfer(p_order_id uuid, p_amount_idr integer, p_reference text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_expected integer;
  v_payment public.checkout_payments%rowtype;
begin
  if not temuraya_private.is_admin() then raise exception using message = 'checkout_forbidden'; end if;

  select price_idr into v_expected from public.checkout_orders where id = p_order_id for update;
  if not found then raise exception using message = 'checkout_order_missing'; end if;
  if v_expected is distinct from p_amount_idr then raise exception using message = 'checkout_amount_mismatch'; end if;

  select * into v_payment from public.checkout_payments where order_id = p_order_id;
  if found then
    if v_payment.amount_idr = p_amount_idr and lower(v_payment.reference) = lower(btrim(p_reference)) then return true; end if;
    raise exception using message = 'checkout_already_verified';
  end if;

  -- Serialize checks for the same reference across different orders.
  perform pg_advisory_xact_lock(hashtextextended(lower(btrim(p_reference)), 3));
  if exists (select 1 from public.checkout_payments where lower(reference) = lower(btrim(p_reference))) then
    raise exception using message = 'checkout_reference_used';
  end if;

  insert into public.checkout_payments (order_id, amount_idr, reference, verified_by)
  values (p_order_id, p_amount_idr, btrim(p_reference), auth.uid());
  return true;
end;
$$;
create unique index checkout_payments_reference_unique on public.checkout_payments (lower(reference));
revoke all on function public.verify_checkout_transfer(uuid, integer, text) from public, anon, authenticated, service_role;
grant execute on function public.verify_checkout_transfer(uuid, integer, text) to authenticated;
