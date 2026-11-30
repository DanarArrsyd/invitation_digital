create table temuraya_private.guest_csv_batches (
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  batch_id uuid not null,
  actor_user_id uuid references auth.users(id) on delete set null,
  request_hash text not null,
  inserted integer not null,
  duplicates integer not null,
  conflicts_skipped integer not null,
  created_at timestamptz not null default now(),
  primary key (invitation_id, batch_id)
);
create table temuraya_private.checkout_csv_exports (
  id bigint generated always as identity primary key,
  invitation_id uuid not null,
  actor_user_id uuid references auth.users(id) on delete set null,
  kind text not null check (kind in ('guests', 'rsvp')),
  row_count integer not null,
  created_at timestamptz not null default now()
);
revoke all on temuraya_private.guest_csv_batches, temuraya_private.checkout_csv_exports
from public, anon, authenticated, service_role;

create function public.get_checkout_csv_context(p_invitation_id uuid)
returns table (title text, can_export_rsvp boolean)
language sql stable security definer set search_path = ''
as $$
  select i.title, i.package_key in ('signature', 'grand')
  from public.invitations i
  where i.id = p_invitation_id and temuraya_private.can_manage_checkout_distribution(p_invitation_id);
$$;
revoke all on function public.get_checkout_csv_context(uuid) from public, anon, authenticated, service_role;
grant execute on function public.get_checkout_csv_context(uuid) to authenticated;

create function public.process_checkout_guest_csv(
  p_invitation_id uuid, p_rows jsonb, p_batch_id uuid default null, p_approved_lines integer[] default '{}'
)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  saved temuraya_private.guest_csv_batches%rowtype;
  request_hash text;
  item jsonb;
  v_name text;
  v_phone text;
  v_category text;
  v_notes text;
  v_line integer;
  seen_lines integer[] := '{}'::integer[];
  seen_rows jsonb := '[]'::jsonb;
  review jsonb := '[]'::jsonb;
  classification text;
  n_inserted integer := 0;
  n_duplicates integer := 0;
  n_conflicts integer := 0;
begin
  if not temuraya_private.can_manage_checkout_distribution(p_invitation_id) then raise exception 'checkout_forbidden'; end if;
  if jsonb_typeof(p_rows) is distinct from 'array'
    or octet_length(p_rows::text) > 300000
    or coalesce(cardinality(p_approved_lines), 0) > 250 then raise exception 'csv_invalid'; end if;
  if jsonb_array_length(p_rows) not between 1 and 250 then raise exception 'csv_invalid'; end if;

  if p_batch_id is not null then
    -- Same invitation lock used by the existing portal guest mutations.
    perform pg_advisory_xact_lock(hashtextextended(p_invitation_id::text, 5));
    request_hash := encode(sha256(convert_to(jsonb_build_array(p_rows, p_approved_lines)::text, 'UTF8')), 'hex');
    select * into saved from temuraya_private.guest_csv_batches b
    where b.invitation_id = p_invitation_id and b.batch_id = p_batch_id;
    if found then
      if saved.request_hash <> request_hash or saved.actor_user_id is distinct from auth.uid() then
        raise exception 'csv_batch_conflict';
      end if;
      return jsonb_build_object('inserted', saved.inserted, 'duplicates', saved.duplicates,
        'conflicts_skipped', saved.conflicts_skipped);
    end if;
  end if;

  for item in select value from jsonb_array_elements(p_rows)
  loop
    if jsonb_typeof(item) <> 'object' or coalesce(item->>'line', '') !~ '^[1-9][0-9]{0,5}$'
      or jsonb_typeof(item->'name') is distinct from 'string'
      or (item->'phone' is not null and jsonb_typeof(item->'phone') not in ('null','string'))
      or (item->'category' is not null and jsonb_typeof(item->'category') not in ('null','string'))
      or (item->'notes' is not null and jsonb_typeof(item->'notes') not in ('null','string')) then
      raise exception 'csv_invalid';
    end if;
    v_line := (item->>'line')::integer;
    v_name := btrim(regexp_replace(item->>'name', '[[:space:]]+', ' ', 'g'));
    v_phone := item->>'phone';
    v_category := item->>'category';
    v_notes := nullif(btrim(item->>'notes'), '');
    if (v_line = any(seen_lines)) or char_length(v_name) not between 1 and 200 or char_length(v_notes) > 300
      or (v_phone is not null and v_phone !~ '^[1-9][0-9]{7,14}$')
      or (v_category is not null and v_category not in ('family', 'friends', 'work', 'other')) then
      raise exception 'csv_invalid';
    end if;
    seen_lines := array_append(seen_lines, v_line);
    select case
      when coalesce(bool_or(candidate.same_name and candidate.same_details), false) then 'duplicate'
      when count(*) > 0 then 'conflict'
      else 'ready'
    end into classification
    from (
      select lower(g.display_name) = lower(v_name) as same_name,
        g.phone_number is not distinct from v_phone and g.category is not distinct from v_category
          and g.notes is not distinct from v_notes as same_details
      from public.guests g where g.invitation_id = p_invitation_id
        and (lower(g.display_name) = lower(v_name) or (v_phone is not null and g.phone_number = v_phone))
      union all
      select prior->>'name' = lower(v_name),
        (prior->>'phone') is not distinct from v_phone and (prior->>'category') is not distinct from v_category
          and (prior->>'notes') is not distinct from v_notes
      from jsonb_array_elements(seen_rows) prior
      where prior->>'name' = lower(v_name) or (v_phone is not null and prior->>'phone' = v_phone)
    ) candidate;
    seen_rows := seen_rows || jsonb_build_array(jsonb_build_object('name', lower(v_name), 'phone', v_phone, 'category', v_category, 'notes', v_notes));

    if p_batch_id is null then
      review := review || jsonb_build_array(jsonb_build_object('line', v_line, 'status', classification));
    elsif classification = 'duplicate' then
      n_duplicates := n_duplicates + 1;
    elsif classification = 'conflict' and not coalesce(v_line = any(p_approved_lines), false) then
      n_conflicts := n_conflicts + 1;
    else
      insert into public.guests(invitation_id, display_name, token, phone_number, category, notes)
      values (p_invitation_id, v_name, gen_random_uuid()::text, v_phone, v_category, v_notes);
      n_inserted := n_inserted + 1;
    end if;
  end loop;

  if p_batch_id is null then return jsonb_build_object('review', review); end if;

  insert into temuraya_private.guest_csv_batches(invitation_id, batch_id, actor_user_id, request_hash, inserted, duplicates, conflicts_skipped)
  values (p_invitation_id, p_batch_id, auth.uid(), request_hash, n_inserted, n_duplicates, n_conflicts);
  return jsonb_build_object('inserted', n_inserted, 'duplicates', n_duplicates, 'conflicts_skipped', n_conflicts);
end;
$$;
revoke all on function public.process_checkout_guest_csv(uuid, jsonb, uuid, integer[]) from public, anon, authenticated, service_role;
grant execute on function public.process_checkout_guest_csv(uuid, jsonb, uuid, integer[]) to authenticated;

create function public.export_checkout_csv(
  p_invitation_id uuid, p_kind text, p_search text default '', p_category text default null,
  p_attendance text default null, p_source text default null
)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  rows jsonb;
  row_count integer;
begin
  if not temuraya_private.can_manage_checkout_distribution(p_invitation_id) then raise exception 'checkout_forbidden'; end if;
  if p_kind = 'guests' then
    select coalesce(jsonb_agg(to_jsonb(q) - 'id' order by lower(q.name), q.id), '[]') into rows
    from (
      select g.id, g.display_name as name, g.phone_number as phone, g.category, g.notes
      from public.guests g
      where g.invitation_id = p_invitation_id and (p_category is null or g.category = p_category)
        and strpos(lower(g.display_name), lower(left(coalesce(p_search,''),100))) > 0
      order by lower(g.display_name), g.id limit 5001
    ) q;
  elsif p_kind = 'rsvp' then
    if not exists (select 1 from public.invitations i where i.id = p_invitation_id and i.package_key in ('signature', 'grand')) then
      raise exception 'csv_export_unavailable';
    end if;
    select coalesce(jsonb_agg(to_jsonb(q) - 'id' order by q.updated_at desc, q.id), '[]') into rows
    from (
      select r.id, r.guest_name as name, r.attendance, r.updated_at,
        case when r.guest_id is null then 'general' else 'personal' end as source
      from public.rsvps r where r.invitation_id = p_invitation_id and r.superseded_at is null
        and (p_attendance is null or r.attendance = p_attendance)
        and (p_source is null or (p_source = 'personal' and r.guest_id is not null) or (p_source = 'general' and r.guest_id is null))
        and strpos(lower(coalesce(r.guest_name,'')), lower(left(coalesce(p_search,''),100))) > 0
      order by r.updated_at desc, r.id limit 5001
    ) q;
  else
    raise exception 'csv_invalid';
  end if;
  row_count := jsonb_array_length(rows);
  if row_count > 5000 then raise exception 'csv_export_limit'; end if;
  insert into temuraya_private.checkout_csv_exports(invitation_id, actor_user_id, kind, row_count)
  values (p_invitation_id, auth.uid(), p_kind, row_count);
  return rows;
end;
$$;
revoke all on function public.export_checkout_csv(uuid, text, text, text, text, text) from public, anon, authenticated, service_role;
grant execute on function public.export_checkout_csv(uuid, text, text, text, text, text) to authenticated;
