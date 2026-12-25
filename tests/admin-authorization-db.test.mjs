import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";

const migrations = new URL("../supabase/migrations/", import.meta.url);
const latest = "20261129000001_admin_authorization.sql";
const migration = (name) => readFileSync(new URL(name, migrations), "utf8");
const adminId = "00000000-0000-4000-8000-000000000001";
const customerId = "00000000-0000-4000-8000-000000000002";
const draftId = "00000000-0000-4000-8000-000000000003";

async function setup(t) {
  const db = new PGlite();
  t.after(() => db.close());
  await db.exec(`
    create role authenticated;
    create role anon;
    create role service_role bypassrls;
    create schema auth;
    create schema storage;
    create table auth.users (
      id uuid primary key,
      email text,
      email_confirmed_at timestamptz,
      raw_user_meta_data jsonb,
      raw_app_meta_data jsonb,
      is_anonymous boolean default false
    );
    create function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
    $$;
    create table storage.buckets (id text primary key, name text, public boolean);
    create table storage.objects (bucket_id text, name text);
    alter table storage.objects enable row level security;
    grant usage on schema auth, storage to authenticated, anon;
    grant select, insert, update, delete on storage.objects to authenticated;
    alter default privileges in schema public grant select, insert, update, delete
      on tables to authenticated, anon, service_role;
  `);
  const files = readdirSync(migrations).filter(
    (name) => name.endsWith(".sql") && name < latest && !name.endsWith("_demo.sql"),
  ).sort();

  for (const name of files) {
    const sql = migration(name)
      .replace(/^create extension if not exists pgcrypto with schema extensions;/m, "")
      .replace(/create extension if not exists pg_cron;[\s\S]*$/, "");
    await db.exec(sql);
  }
  await db.query(
    "insert into auth.users (id, raw_user_meta_data) values ($1, $3), ($2, $3)",
    [adminId, customerId, JSON.stringify({ temuraya_role: "admin" })],
  );
  await db.query(`
    insert into public.invitations (id, title, slug, theme_id, package_key, type)
    select $1, 'Undangan draft', 'synthetic-draft', id, 'grand', 'wedding'
    from public.themes where slug = 'nusantara-ivory'
  `, [draftId]);
  return db;
}

async function asUser(db, id) {
  await db.exec("reset role");
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [id]);
  await db.exec(id ? "set role authenticated" : "set role anon");
}

test("admin policy migration requires explicit provisioning on an existing installation", async (t) => {
  const db = await setup(t);
  await assert.rejects(db.exec(migration(latest)), /Tetapkan role admin Temuraya/);
});

test("existing admin retains access, while other accounts have no admin data or mutation access", async (t) => {
  const db = await setup(t);
  await db.query("update auth.users set raw_app_meta_data = $2 where id = $1", [
    adminId, JSON.stringify({ temuraya_role: "admin" }),
  ]);
  await db.exec(migration(latest));

  await asUser(db, adminId);
  assert.equal(
    (await db.query("select title from public.invitations where id = $1", [draftId])).rows[0]?.title,
    "Undangan draft",
  );
  assert.equal(
    (await db.query("update public.site_settings set whatsapp_message = 'Tes admin' returning id")).rows.length,
    1,
  );
  await db.exec("insert into storage.objects values ('invitation-media', 'synthetic-photo.webp')");

  await asUser(db, customerId);
  assert.equal((await db.query("select id from public.invitations")).rows.length, 0);
  assert.equal((await db.query("select invitation_id from public.invitation_deletion_jobs")).rows.length, 0);
  assert.equal((await db.query("select id from public.site_settings")).rows.length, 0);
  assert.equal(
    (await db.query("update public.site_settings set whatsapp_message = 'Tes customer' returning id")).rows.length,
    0,
  );
  await assert.rejects(
    db.exec("insert into storage.objects values ('invitation-media', 'customer-upload.webp')"),
    /row-level security policy/,
  );
  await assert.rejects(
    db.query("select public.queue_invitation_deletion($1, 'synthetic-draft')", [draftId]),
    /Akses admin diperlukan/,
  );

  await asUser(db, "");
  assert.equal((await db.query("select id from public.site_settings")).rows.length, 1);
  assert.equal((await db.query("select id from public.invitations")).rows.length, 0);

  await db.exec("reset role");
  await db.query("update auth.users set raw_app_meta_data = '{}' where id = $1", [adminId]);
  await asUser(db, adminId);
  assert.equal((await db.query("select id from public.invitations")).rows.length, 0);
});

const checkoutMigration = "20261129000002_checkout.sql";
const requestId = "11111111-1111-4111-8111-111111111111";
const requestId2 = "22222222-2222-4222-8222-222222222222";
const otherCustomer = "00000000-0000-4000-8000-000000000004";

async function setupCheckout(t) {
  const db = await setup(t);
  await db.query("update auth.users set raw_app_meta_data = $2 where id = $1", [
    adminId, JSON.stringify({ temuraya_role: "admin" }),
  ]);
  await db.query("insert into auth.users (id) values ($1)", [otherCustomer]);
  await db.exec(migration(latest));
  await db.exec(migration(checkoutMigration));
  await db.exec("update public.themes set is_listed = true where slug = 'nusantara-ivory'");
  await asUser(db, adminId);
  await db.query(`
    insert into public.checkout_payment_account (bank, account_number, account_holder, is_active, updated_by)
    values ('Bank Uji', '00012345', 'Temuraya Uji', true, $1)
  `, [adminId]);
  return db;
}

async function serviceRole(db) {
  await db.exec("reset role; set role service_role");
}

async function recordCheckout(db, submissionId, {
  type = "wedding", name = "Pelanggan Uji", email = "CHECKOUT@example.test", amount = 150_000,
} = {}) {
  const result = await db.query(`
    select * from public.create_checkout_order($1, 'nusantara-ivory', $2, $3, $4, $5)
  `, [submissionId, type, name, email, amount]);
  return result.rows[0];
}

test("checkout records one order, preserves its snapshots and rejects incompatible designs or conflicting retries", async (t) => {
  const db = await setupCheckout(t);
  await serviceRole(db);
  const order = await recordCheckout(db, requestId);
  assert.equal(order.total_idr, 150_000);
  assert.equal(order.transfer_account_number, "00012345");
  await assert.rejects(recordCheckout(db, requestId, { name: "Nama Lain" }), /checkout_conflict/);
  await assert.rejects(recordCheckout(db, requestId2, { type: "corporate" }), /checkout_invalid_template/);

  await asUser(db, adminId);
  await db.exec("update public.checkout_payment_account set account_number = '00054321', is_active = false");

  await serviceRole(db);
  const retry = await recordCheckout(db, requestId, { email: "checkout@example.test", amount: 175_000 });
  assert.deepEqual(retry, order);
  await assert.rejects(recordCheckout(db, requestId2), /checkout_unavailable/);
  assert.equal((await db.query("select count(*)::int as count from public.checkout_orders")).rows[0].count, 1);
  assert.equal((await db.query("select count(*)::int as count from public.checkout_customers")).rows[0].count, 1);
});

test("payment verification is admin-only, checks amount and prevents reuse of a transfer reference", async (t) => {
  const db = await setupCheckout(t);
  await serviceRole(db);
  const first = await recordCheckout(db, requestId);
  const second = await recordCheckout(db, requestId2, { name: "Pelanggan Kedua", email: "other@example.test" });
  const verify = (id, amount, reference) => db.query("select public.verify_checkout_transfer($1, $2, $3) as ok", [id, amount, reference]);

  await asUser(db, customerId);
  await assert.rejects(recordCheckout(db, requestId), /permission denied/);
  await assert.rejects(verify(first.order_id, 150_000, "REF-UJI"), /checkout_forbidden/);
  assert.equal((await db.query("select id from public.checkout_orders")).rows.length, 0);
  assert.equal((await db.query("select id from public.checkout_payment_account")).rows.length, 0);
  await asUser(db, "");
  await assert.rejects(db.query("select id from public.checkout_orders"), /permission denied/);

  await asUser(db, adminId);
  await assert.rejects(verify(first.order_id, 149_000, "REF-UJI"), /checkout_amount_mismatch/);
  assert.equal((await verify(first.order_id, 150_000, "REF-UJI")).rows[0].ok, true);
  assert.equal((await verify(first.order_id, 150_000, "ref-uji")).rows[0].ok, true);
  await assert.rejects(verify(second.order_id, 150_000, "ref-uji"), /checkout_reference_used/);
  await assert.rejects(verify(first.order_id, 150_000, "REF-LAIN"), /checkout_already_verified/);
  assert.deepEqual((await db.query("select verified_by from public.checkout_payments")).rows, [{ verified_by: adminId }]);

  await db.exec("reset role");
  await db.query(`
    update public.checkout_customers set owner_user_id = case when email = 'checkout@example.test'
      then $1::uuid else $2::uuid end
  `, [customerId, otherCustomer]);
  await asUser(db, customerId);
  assert.deepEqual((await db.query("select id from public.checkout_orders")).rows, [{ id: first.order_id }]);
  assert.equal((await db.query("select order_id from public.checkout_payments")).rows.length, 1);
  await asUser(db, otherCustomer);
  assert.deepEqual((await db.query("select id from public.checkout_orders")).rows, [{ id: second.order_id }]);
  assert.equal((await db.query("select order_id from public.checkout_payments")).rows.length, 0);
});

test("admin checkout queue tracks one verified order through drafting, publication and expiration", async (t) => {
  const db = await setupCheckout(t);
  await serviceRole(db);
  const paid = await recordCheckout(db, requestId);
  const unpaid = await recordCheckout(db, requestId2, { email: "unpaid@example.test" });
  await db.exec("reset role");
  await db.exec(migration("20261129000003_checkout_operations.sql"));
  await db.query(`
    update public.checkout_customers set owner_user_id = $1 where email = 'checkout@example.test'
  `, [customerId]);

  const createDraft = (id, title = "Undangan Uji") => db.query(
    "select public.create_checkout_invitation($1, $2, '{}'::jsonb) as id", [id, title],
  );
  const stages = async () => Object.fromEntries(
    (await db.query("select id, stage from public.admin_checkout_queue")).rows.map(({ id, stage }) => [id, stage]),
  );
  const summary = async () => (await db.query(`
    select total_orders::int, awaiting_payment::int, ready_orders::int, draft_invitations::int,
      published_invitations::int, closed_invitations::int, verified_total_idr::int
    from public.get_admin_checkout_summary()
  `)).rows[0];

  await asUser(db, "");
  await assert.rejects(createDraft(paid.order_id), /permission denied/);
  await assert.rejects(stages(), /permission denied/);
  await asUser(db, customerId);
  await assert.rejects(createDraft(paid.order_id), /checkout_forbidden/);
  assert.deepEqual(await stages(), {});
  assert.equal(await summary(), undefined);

  await asUser(db, adminId);
  assert.deepEqual(await stages(), { [paid.order_id]: "payment", [unpaid.order_id]: "payment" });
  assert.equal((await summary()).verified_total_idr, 0);
  await assert.rejects(createDraft(paid.order_id), /checkout_payment_required/);
  await db.query("select public.verify_checkout_transfer($1, 150000, 'REF-DRAF')", [paid.order_id]);
  assert.equal((await stages())[paid.order_id], "ready");
  assert.equal((await summary()).ready_orders, 1);
  await assert.rejects(createDraft(paid.order_id, " "), /checkout_invitation_invalid/);

  const { id } = (await createDraft(paid.order_id)).rows[0];
  assert.equal((await createDraft(paid.order_id, "Judul dari retry")).rows[0].id, id);
  assert.equal((await stages())[paid.order_id], "draft");
  assert.equal((await summary()).draft_invitations, 1);

  assert.deepEqual((await db.query(`
    select i.slug, i.title, i.type, i.package_key, i.status, i.created_by, i.is_demo,
      i.theme_id = o.theme_id as theme_matches
    from public.invitations i join public.checkout_orders o on o.invitation_id = i.id
    where o.id = $1
  `, [paid.order_id])).rows, [{
    slug: `undangan-${id}`, title: "Undangan Uji", type: "wedding", package_key: "grand",
    status: "draft", created_by: adminId, is_demo: false, theme_matches: true,
  }]);
  await assert.rejects(db.query("update public.invitations set is_demo = true where id = $1", [id]), /tidak bisa dijadikan demo/);
  await assert.rejects(db.query("delete from public.invitations where id = $1", [id]), /checkout_orders_invitation_id_fkey/);

  const { rows: [customer] } = await db.query("select customer_id from public.checkout_orders where id = $1", [paid.order_id]);
  assert.deepEqual(
    (await db.query("select id from public.admin_checkout_queue where customer_id = $1", [customer.customer_id])).rows,
    [{ id: paid.order_id }],
  );

  await db.query("update public.invitations set status = 'published', expires_at = now() + interval '1 day' where id = $1", [id]);
  assert.equal((await stages())[paid.order_id], "published");
  assert.equal((await summary()).published_invitations, 1);
  await db.query("update public.invitations set expires_at = now() - interval '1 second' where id = $1", [id]);

  assert.deepEqual(await stages(), { [paid.order_id]: "closed", [unpaid.order_id]: "payment" });
  assert.deepEqual(await summary(), {
    total_orders: 2, awaiting_payment: 1, ready_orders: 0, draft_invitations: 0,
    published_invitations: 0, closed_invitations: 1, verified_total_idr: 150_000,
  });
});

test("portal access requires explicit payment-backed approval and verified mailbox ownership", async (t) => {
  const db = await setupCheckout(t);
  const thirdSubmission = "33333333-3333-4333-8333-333333333333";
  await serviceRole(db);
  const alice = await recordCheckout(db, requestId, { email: "alice@example.test" });
  const bob = await recordCheckout(db, requestId2, { email: "bob@example.test" });
  const unrelated = await recordCheckout(db, thirdSubmission, { email: "alice@example.test" });
  await db.exec("reset role");
  await db.exec(migration("20261129000003_checkout_operations.sql"));
  await db.exec(migration("20261129000004_checkout_portal.sql"));
  await db.exec(migration("20261129000005_checkout_portal_guests.sql"));
  await db.query("update auth.users set email = 'alice@example.test' where id = $1", [customerId]);
  await db.query("update auth.users set email = 'bob@example.test', email_confirmed_at = now() where id = $1", [otherCustomer]);
  await db.query("update auth.users set email = 'operator@example.test', email_confirmed_at = now() where id = $1", [adminId]);

  const customerFor = async (order) => (await db.query(
    "select customer_id from public.checkout_orders where id = $1", [order.order_id],
  )).rows[0].customer_id;
  const approve = (id) => db.query("select public.approve_checkout_portal($1) as ok", [id]);
  const canRequest = async (email) => (await db.query(
    "select public.can_request_checkout_portal_code($1) as ok", [email],
  )).rows[0].ok;
  const claim = () => db.query("select public.claim_checkout_portal()");
  const list = async () => (await db.query("select * from public.list_checkout_portal_orders()")).rows;
  const pay = (order, ref) => db.query(
    "select public.verify_checkout_transfer($1, 150000, $2)", [order.order_id, ref],
  );

  await asUser(db, adminId);
  const aliceCustomer = await customerFor(alice);
  const bobCustomer = await customerFor(bob);
  assert.equal((await approve(aliceCustomer)).rows[0].ok, false);
  await pay(alice, "PORTAL-ALICE");
  await pay(bob, "PORTAL-BOB");
  await pay(unrelated, "PORTAL-UNRELATED");
  assert.equal((await approve(aliceCustomer)).rows[0].ok, true);
  assert.equal((await approve(aliceCustomer)).rows[0].ok, true);
  assert.deepEqual((await db.query(
    "select portal_approved_by from public.checkout_customers where id = $1", [aliceCustomer],
  )).rows, [{ portal_approved_by: adminId }]);
  const { rows: [{ id: draft }] } = await db.query(
    "select public.create_checkout_invitation($1, 'Undangan Alice', '{}'::jsonb) as id", [alice.order_id],
  );
  assert.equal((await list()).length, 0, "administrator uses a separate dashboard");

  await asUser(db, "");
  await assert.rejects(claim(), /permission denied/);
  await assert.rejects(list(), /permission denied/);
  await assert.rejects(canRequest("alice@example.test"), /permission denied/);

  await asUser(db, customerId);
  await assert.rejects(approve(bobCustomer), /checkout_forbidden/);
  await assert.rejects(canRequest("alice@example.test"), /permission denied/);
  await claim();
  assert.equal((await list()).length, 0, "unverified email cannot claim");

  await serviceRole(db);
  assert.equal(await canRequest(" ALICE@example.test "), true);
  assert.equal(await canRequest("bob@example.test"), false, "paid alone cannot trigger an OTP");
  assert.equal(await canRequest("operator@example.test"), false);
  await db.exec("reset role");
  await db.query("update auth.users set email_confirmed_at = now() where id = $1", [customerId]);

  await asUser(db, customerId);
  await claim();
  await claim();
  const [aliceOrder] = await list();
  assert.equal(aliceOrder.order_id, alice.order_id);
  assert.equal(aliceOrder.invitation_title, "Undangan Alice");
  assert.equal(aliceOrder.stage, "draft");
  assert.equal(aliceOrder.public_slug, null);
  assert.deepEqual((await list()).map((row) => row.order_id), [alice.order_id], "same email does not claim an unapproved order");

  await asUser(db, adminId);
  assert.equal((await approve(bobCustomer)).rows[0].ok, true);
  await db.query("update public.invitations set status = 'published', expires_at = now()+interval '1 day' where id = $1", [draft]);
  await asUser(db, otherCustomer);
  await claim();
  assert.deepEqual((await list()).map((row) => row.order_id), [bob.order_id]);

  await asUser(db, customerId);
  assert.equal((await list())[0].public_slug, `undangan-${draft}`);
  await asUser(db, adminId);
  await db.query("update public.invitations set expires_at = now()-interval '1 second' where id = $1", [draft]);
  await asUser(db, customerId);
  assert.equal((await list())[0].stage, "closed");
  assert.equal((await list())[0].public_slug, null);

  const saveGuest = (invitation, id, name, phone = null, category = null, notes = null) => db.query(
    "select public.save_checkout_portal_guest($1,$2,$3,$4,$5,$6) as id", [invitation, id, name, phone, category, notes],
  );
  const listGuests = async (invitation, search = "", category = null) => (await db.query(
    "select * from public.list_checkout_portal_guests($1,$2,$3)", [invitation, search, category],
  )).rows[0].guests;
  const deleteGuest = async (invitation, id) => (await db.query(
    "select public.delete_checkout_portal_guest($1,$2) as ok", [invitation, id],
  )).rows[0].ok;

  await asUser(db, adminId);
  const { rows: [{ id: bobInvitation }] } = await db.query(
    "select public.create_checkout_invitation($1, 'Undangan Bob', '{}'::jsonb) as id", [bob.order_id],
  );
  const { rows: [{ id: legacyGuest }] } = await db.query(
    "insert into public.guests(invitation_id, display_name, token) values ($1,'Tamu Lama','legacy-test-token') returning id", [draft],
  );
  await asUser(db, "");
  await assert.rejects(listGuests(draft), /permission denied/);
  await assert.rejects(saveGuest(draft, null, "Anonymous"), /permission denied/);
  await asUser(db, otherCustomer);
  await assert.rejects(listGuests(draft), /checkout_forbidden/);
  await assert.rejects(saveGuest(draft, legacyGuest, "Bukan tamunya"), /checkout_forbidden/);
  await assert.rejects(deleteGuest(draft, legacyGuest), /checkout_forbidden/);
  const { rows: [{ id: bobsGuest }] } = await saveGuest(bobInvitation, null, "Tamu Bob");

  await asUser(db, customerId);
  assert.equal((await listGuests(draft))[0].phone_number, null);
  assert.equal((await listGuests(draft))[0].category, null);
  assert.equal(Object.hasOwn((await listGuests(draft))[0], "token"), false);
  await assert.rejects(saveGuest(draft, bobsGuest, "Di luar scope"), /guest_missing/);
  await assert.rejects(saveGuest(draft, null, "Nomor salah", "abc"), /guest_invalid/);
  assert.equal(await deleteGuest(draft, bobsGuest), false);
  assert.equal((await db.query("select id from public.guests")).rows.length, 0, "direct guest table access remains admin-only");

  const { rows: [{ id: guest }] } = await saveGuest(draft, null, "  Mira   Putri  ", null, "friends");
  assert.equal((await saveGuest(draft, null, "mira Putri", null, "friends")).rows[0].id, guest);
  assert.notEqual((await saveGuest(draft, null, "Mira Putri", "628123456789", "friends")).rows[0].id, guest);
  assert.equal((await listGuests(draft, "mira", "friends")).length, 2);
  assert.deepEqual(await listGuests(draft, "mira", "family"), []);
  await saveGuest(draft, legacyGuest, "Tamu Lama Baru", null, "family", "Catatan privat");
  assert.equal((await listGuests(draft, "lama"))[0].notes, "Catatan privat");

  await asUser(db, adminId);
  assert.deepEqual((await db.query("select token from public.guests where id = $1", [legacyGuest])).rows, [
    { token: "legacy-test-token" },
  ]);
  await asUser(db, customerId);
  assert.equal(await deleteGuest(draft, guest), true);
  assert.equal(await deleteGuest(draft, guest), false);

  await db.exec("reset role");
  assert.deepEqual((await db.query(`
    select actor_user_id, action from temuraya_private.checkout_guest_audit
    where guest_id = $1 order by id
  `, [legacyGuest])).rows, [
    { actor_user_id: adminId, action: "insert" },
    { actor_user_id: customerId, action: "update" },
  ]);
  assert.deepEqual((await db.query(`
    select action from temuraya_private.checkout_guest_audit where guest_id = $1 order by id
  `, [guest])).rows, [{ action: "insert" }, { action: "delete" }]);

  await db.query("delete from auth.users where id = $1", [customerId]);
  const replacement = "00000000-0000-4000-8000-000000000006";
  await db.query(
    "insert into auth.users (id, email, email_confirmed_at) values ($1, 'alice@example.test', now())",
    [replacement],
  );
  await serviceRole(db);
  assert.equal(await canRequest("alice@example.test"), false, "deleted Auth identity requires manual recovery");
  await asUser(db, replacement);
  await claim();
  assert.deepEqual(await list(), []);
});

test("public RSVP keeps legacy rows and atomically updates a personal response on an active invitation", async (t) => {
  const db = await setupCheckout(t);
  await db.exec("reset role");
  await db.query(`
    update public.invitations set status = 'published', expires_at = now()+interval '1 day',
      settings = '{"features":{"rsvp":true,"wishes":true}}'::jsonb where id = $1
  `, [draftId]);
  const { rows: [{ id: guest }] } = await db.query(`
    insert into public.guests(invitation_id, display_name, token) values ($1,'Tamu Lama','old-personal-token') returning id
  `, [draftId]);
  await db.query(`
    insert into public.rsvps(invitation_id, guest_id, guest_name, attendance, created_at, updated_at)
    values ($1,$2,'Lama','not_attending',now()-interval '2 days',now()-interval '2 days'),
      ($1,$2,'Tamu Lama','attending',now()-interval '1 day',now()-interval '1 day'),
      ($1,null,'Nonpersonal','attending',now()-interval '2 days',now()-interval '2 days')
  `, [draftId, guest]);
  await db.exec(migration("20261129000006_atomic_public_rsvp.sql"));

  const submit = (token, name, attendance = "attending", session = requestId) => db.query(
    "select public.submit_public_rsvp($1,$2,$3,$4,$5) as guest", [draftId, token, name, attendance, session],
  );
  await asUser(db, "");
  await assert.rejects(submit(null, "Publik"), /permission denied/);
  await asUser(db, customerId);
  await assert.rejects(submit("old-personal-token", "Pelanggan"), /permission denied/);
  await asUser(db, adminId);
  assert.equal((await db.query("select count(*)::int as n from public.rsvps")).rows[0].n, 2);

  await serviceRole(db);
  assert.equal((await db.query("select count(*)::int as n from public.rsvps")).rows[0].n, 3);
  await assert.rejects(submit("not-this-token", "Fallback"), /rsvp_invalid_link/);
  const [resubmitted, repeated] = await Promise.all([
    submit("old-personal-token", "Nama palsu", "not_attending"),
    submit("old-personal-token", null, "not_attending"),
  ]);
  assert.equal(resubmitted.rows[0].guest, guest);
  assert.equal(repeated.rows[0].guest, guest);
  assert.deepEqual((await db.query(`
    select guest_name, attendance from public.rsvps where guest_id = $1 and superseded_at is null
  `, [guest])).rows, [{ guest_name: "Tamu Lama", attendance: "not_attending" }]);
  await assert.rejects(db.query(
    "insert into public.rsvps(invitation_id, guest_id, guest_name, attendance) values ($1,$2,'Tamu Lama','attending')", [draftId, guest],
  ), /rsvps_active_guest_idx/);

  for (let i = 0; i < 5; i++) assert.equal((await submit(null, `Umum ${i}`)).rows[0].guest, null);
  await assert.rejects(submit(null, "Berlebihan"), /rsvp_rate_limit/);
  await submit(null, "Sesi berbeda", "attending", requestId2);

  await asUser(db, adminId);
  await db.query("update public.invitations set settings = jsonb_set(settings,'{features,rsvp}','false'::jsonb) where id = $1", [draftId]);
  await serviceRole(db);
  await assert.rejects(submit("old-personal-token", null), /rsvp_unavailable/);
  await asUser(db, adminId);
  await db.query("update public.invitations set settings = jsonb_set(settings,'{features,rsvp}','true'::jsonb), expires_at=now()-interval '1 second' where id = $1", [draftId]);
  await serviceRole(db);
  await assert.rejects(submit("old-personal-token", null), /rsvp_unavailable/);
  await assert.rejects(db.query(
    "insert into public.wishes(invitation_id,guest_name,message) values ($1,'Tamu','Selamat')", [draftId],
  ), /Ucapan tidak tersedia/);
});

test("checkout distribution scopes templates, previews, RSVP totals and manual send history", async (t) => {
  const db = await setupCheckout(t);
  await serviceRole(db);
  const order = await recordCheckout(db, requestId, { email: "owner@example.test" });
  await db.exec("reset role");
  for (const name of [
    "20261129000003_checkout_operations.sql", "20261129000004_checkout_portal.sql",
    "20261129000005_checkout_portal_guests.sql", "20261129000006_atomic_public_rsvp.sql",
    "20261129000007_checkout_distribution.sql",
  ]) await db.exec(migration(name));
  await db.query("update auth.users set email = 'owner@example.test', email_confirmed_at = now() where id = $1", [customerId]);

  await asUser(db, adminId);
  await db.query("select public.verify_checkout_transfer($1,150000,'SEND-TEST')", [order.order_id]);
  await db.query("select public.approve_checkout_portal(customer_id) from public.checkout_orders where id = $1", [order.order_id]);
  const { rows: [{ id: invitation }] } = await db.query(
    `select public.create_checkout_invitation($1,'Undangan Uji','{"features":{"rsvp":true}}'::jsonb) as id`, [order.order_id],
  );
  const { rows: [{ id: guest }] } = await db.query(`
    insert into public.guests(invitation_id, display_name, token, phone_number)
    values ($1,'Dewi','dewi-legacy-token','628123456789') returning id
  `, [invitation]);
  const { rows: [{ id: noPhone }] } = await db.query(`
    insert into public.guests(invitation_id, display_name, token) values ($1,'Bagas','bagas-token') returning id
  `, [invitation]);
  const list = async () => (await db.query("select * from public.list_checkout_distribution($1)", [invitation])).rows[0];
  const save = (template) => db.query("select public.save_checkout_distribution_template($1,$2)", [invitation, template]);
  const event = (action, id = guest) => db.query("select public.record_checkout_distribution($1,$2,$3)", [invitation, id, action]);
  const preview = () => db.query("select * from public.get_checkout_distribution_preview($1,$2)", [invitation, guest]);
  assert.equal((await list()).is_live, false);
  assert.equal((await list()).guests[0].token, null);
  assert.deepEqual((await preview()).rows, []);
  await assert.rejects(event("open"), /distribution_unavailable/);

  await db.query("update public.invitations set status='published', expires_at=now()+interval '1 day' where id=$1", [invitation]);
  await serviceRole(db);
  await db.query("select public.submit_public_rsvp($1,'dewi-legacy-token',null,'attending',$2)", [invitation, requestId]);
  await db.query("select public.submit_public_rsvp($1,null,'Umum','attending',$2)", [invitation, requestId]);

  await asUser(db, otherCustomer);
  await assert.rejects(list(), /checkout_forbidden/);
  await assert.rejects(save("{invitation_link}"), /checkout_forbidden/);
  await assert.rejects(event("mark"), /checkout_forbidden/);
  assert.deepEqual((await preview()).rows, []);
  await asUser(db, customerId);
  await db.query("select public.claim_checkout_portal()");
  await assert.rejects(save("Tidak punya link"), /distribution_template_invalid/);
  await assert.rejects(save("{unknown} {invitation_link}"), /distribution_template_invalid/);
  await save("Halo {guest_name}\n\n{invitation_link}");
  assert.equal((await list()).template, "Halo {guest_name}\n\n{invitation_link}");
  assert.deepEqual((await list()).rsvp, { attending: 1, not_attending: 0, unlinked: 1 });
  assert.equal((await preview()).rows[0].token, "dewi-legacy-token");
  await assert.rejects(event("open", noPhone), /distribution_guest_missing/);
  await event("open");
  await event("open");
  const opened = (await list()).guests.find((row) => row.id === guest);
  assert.ok(opened.opened_at);
  assert.equal(opened.sent_at, null);
  await event("mark");
  await event("mark");
  assert.ok((await list()).guests.find((row) => row.id === guest).sent_at);
  await asUser(db, adminId);
  await event("undo");
  const undone = (await list()).guests.find((row) => row.id === guest);
  assert.equal(undone.opened_at, opened.opened_at);
  assert.equal(undone.sent_at, null);
  await save(null);
  assert.equal((await list()).template, null);
  await db.query("update public.invitations set expires_at=now()-interval '1 second' where id=$1", [invitation]);
  await assert.rejects(event("mark"), /distribution_unavailable/);
  assert.deepEqual((await preview()).rows, []);

  await db.exec("reset role");
  assert.deepEqual((await db.query(`
    select action, actor_user_id from temuraya_private.distribution_events where guest_id=$1 order by id
  `, [guest])).rows, [
    { action: "open", actor_user_id: customerId },
    { action: "mark", actor_user_id: customerId },
    { action: "undo", actor_user_id: adminId },
  ]);
  assert.equal((await db.query("select count(*)::int as n from public.analytics_events")).rows[0].n, 0);
});

test("guest CSV previews without writing, saves an idempotent batch, and exports scoped active data", async (t) => {
  const db = await setupCheckout(t);
  await serviceRole(db);
  const order = await recordCheckout(db, requestId, { email: "owner@example.test" });
  await db.exec("reset role");
  for (const name of readdirSync(migrations).filter(
    (name) => name >= "20261129000003" && name <= "20261129000008_checkout_guest_csv.sql",
  ).sort()) await db.exec(migration(name));
  await db.query("update auth.users set email = 'owner@example.test', email_confirmed_at = now() where id = $1", [customerId]);

  await asUser(db, adminId);
  await db.query("select public.verify_checkout_transfer($1,150000,'CSV-TEST')", [order.order_id]);
  await db.query("select public.approve_checkout_portal(customer_id) from public.checkout_orders where id = $1", [order.order_id]);
  const { rows: [{ id: invitation }] } = await db.query(
    "select public.create_checkout_invitation($1,'Undangan CSV','{}'::jsonb) as id", [order.order_id],
  );
  const { rows: [{ id: guest }] } = await db.query(`
    insert into public.guests(invitation_id, display_name, token, phone_number, category)
      values ($1,'Dewi','dewi-csv-token','628123456789','friends') returning id
  `, [invitation]);
  await db.query(`
    insert into public.rsvps(invitation_id, guest_id, guest_name, attendance, superseded_at)
    values ($1,$2,'Dewi','not_attending',now()), ($1,$2,'Dewi','attending',null),
      ($1,null,'Bagas','attending',null)
  `, [invitation, guest]);

  const fileRows = [
    { line: 2, name: "dewi", phone: "628123456789", category: "friends", notes: null },
    { line: 3, name: "Dewi Utami", phone: "628123456789", category: "family", notes: null },
    { line: 4, name: "Nabila", phone: null, category: "friends", notes: null },
    { line: 5, name: "NABILA", phone: null, category: "friends", notes: null },
    { line: 6, name: "Dewi", phone: null, category: "work", notes: null },
  ];
  const process = async (rows = fileRows, batch = null, approvals = []) => (await db.query(
    "select public.process_checkout_guest_csv($1,$2::jsonb,$3,$4::int[]) as value",
    [invitation, JSON.stringify(rows), batch, approvals],
  )).rows[0].value;
  const download = async (kind, q = "", category = null, attendance = null, source = null) => (await db.query(
    "select public.export_checkout_csv($1,$2,$3,$4,$5,$6) as value", [invitation, kind, q, category, attendance, source],
  )).rows[0].value;

  await asUser(db, "");
  await assert.rejects(process(), /permission denied/);
  await assert.rejects(download("rsvp"), /permission denied/);
  await asUser(db, otherCustomer);
  await assert.rejects(download("guests"), /checkout_forbidden/);
  await assert.rejects(process(), /checkout_forbidden/);
  assert.equal((await db.query("select * from public.get_checkout_csv_context($1)", [invitation])).rows.length, 0);

  await asUser(db, customerId);
  await db.query("select public.claim_checkout_portal()");
  assert.deepEqual(await process(), { review: [
    { line: 2, status: "duplicate" }, { line: 3, status: "conflict" }, { line: 4, status: "ready" },
    { line: 5, status: "duplicate" }, { line: 6, status: "conflict" },
  ] });
  assert.equal((await download("guests")).length, 1, "preview does not write");
  await assert.rejects(process([
    { line: 7, name: "Tidak tersimpan" }, { line: 8, name: "", phone: "abc" },
  ], requestId2), /csv_invalid/);
  assert.equal((await download("guests", "Tidak tersimpan")).length, 0, "a failed batch rolls back");
  const results = await Promise.all([process(fileRows, requestId, [3]), process(fileRows, requestId, [3])]);
  assert.deepEqual(results, Array(2).fill({ inserted: 2, duplicates: 2, conflicts_skipped: 1 }));
  await assert.rejects(process(fileRows, requestId, [6]), /csv_batch_conflict/);
  assert.deepEqual(await download("guests", "dewi", "family"), [
    { name: "Dewi Utami", phone: "628123456789", category: "family", notes: null },
  ]);
  const attendance = await download("rsvp", "", null, "attending", "personal");
  assert.equal(attendance.length, 1);
  assert.equal(attendance[0].name, "Dewi");
  assert.equal(attendance[0].source, "personal");
  assert.equal(Object.hasOwn(attendance[0], "token"), false);
  assert.equal((await download("rsvp", "", null, null, "general"))[0].name, "Bagas");

  await asUser(db, adminId);
  assert.equal((await download("guests")).length, 3);
  await db.query("update public.invitations set package_key='intimate' where id=$1", [invitation]);
  await assert.rejects(download("rsvp"), /csv_export_unavailable/);
  await db.exec("reset role");
  assert.deepEqual((await db.query(`
    select inserted, duplicates, conflicts_skipped, actor_user_id from temuraya_private.guest_csv_batches
  `)).rows, [{ inserted: 2, duplicates: 2, conflicts_skipped: 1, actor_user_id: customerId }]);
  assert.deepEqual((await db.query(`
    select actor_user_id, row_count, kind from temuraya_private.checkout_csv_exports order by id desc limit 1
  `)).rows, [{ actor_user_id: adminId, row_count: 3, kind: "guests" }]);
});

test("access report deduplicates browser events, scopes Grand data, and preserves archived counts", async (t) => {
  const db = await setupCheckout(t);
  await serviceRole(db);
  const order = await recordCheckout(db, requestId, { email: "owner@example.test" });
  await db.exec("reset role");
  for (const name of [
    "20261129000003_checkout_operations.sql", "20261129000004_checkout_portal.sql",
    "20261129000005_checkout_portal_guests.sql", "20261130000001_invitation_access_metrics.sql",
  ]) await db.exec(migration(name));
  await db.query("update auth.users set email = 'owner@example.test', email_confirmed_at = now() where id = $1", [customerId]);
  await asUser(db, adminId);
  await db.query("select public.verify_checkout_transfer($1,150000,'ACCESS-TEST')", [order.order_id]);
  await db.query("select public.approve_checkout_portal(customer_id) from public.checkout_orders where id = $1", [order.order_id]);
  const { rows: [{ id: invitation }] } = await db.query(
    "select public.create_checkout_invitation($1,'Undangan Akses','{}'::jsonb) as id", [order.order_id],
  );
  await db.query("update public.invitations set status='published',is_demo=true where id=$1", [draftId]);

  const record = async (type = "visible_visit", session = requestId, id = invitation) => (await db.query(
    "select public.record_visible_invitation_access($1,$2,$3) as ok", [id, session, type],
  )).rows[0].ok;
  const report = async (days = 7) => (await db.query(
    "select title,day::text,visits::int,browsers::int,cover_opens::int from public.get_invitation_access_report($1,$2)", [invitation, days],
  )).rows;

  await asUser(db, "");
  await assert.rejects(record(), /permission denied/);
  await assert.rejects(report(), /permission denied/);
  await asUser(db, otherCustomer);
  assert.deepEqual(await report(), []);
  await asUser(db, customerId);
  assert.deepEqual(await report(), []);
  await db.query("select public.claim_checkout_portal()");
  assert.equal((await report()).length, 7);
  assert.deepEqual((await report())[0], { title: "Undangan Akses", day: (await report())[0].day, visits: 0, browsers: 0, cover_opens: 0 });
  assert.deepEqual(await report(31), []);
  const { rows: [listed] } = await db.query("select has_access_analytics from public.list_checkout_portal_orders()");
  assert.equal(listed.has_access_analytics, true);

  await serviceRole(db);
  assert.equal(await record(), false, "draft is excluded");
  assert.equal(await record("visible_cover", requestId, draftId), false, "demo is excluded");
  await asUser(db, adminId);
  await db.query("update public.invitations set status='published', expires_at=now()+interval '1 day' where id=$1", [invitation]);
  await serviceRole(db);
  assert.equal(await record("rsvp_submitted"), false, "write API accepts only access events");
  assert.equal(await record(), true);
  assert.equal(await record(), false);
  assert.equal(await record("visible_cover"), true);
  assert.equal(await record("visible_cover"), false);
  assert.equal(await record("visible_visit", requestId2), true);
  await db.query(`
    insert into public.analytics_events(invitation_id,event_type,session_id,created_at,access_bucket)
    select $1::uuid, seed.event_type, $2, seed.occurred_at,
      case when seed.event_type <> 'invitation_open' then seed.occurred_at end
    from (values
      ('visible_visit', (((now() at time zone 'Asia/Jakarta')::date - 1) + time '12:00') at time zone 'Asia/Jakarta'),
      ('visible_visit', (((now() at time zone 'Asia/Jakarta')::date - 1) + time '10:00') at time zone 'Asia/Jakarta'),
      ('invitation_open', (((now() at time zone 'Asia/Jakarta')::date - 2) + time '12:00') at time zone 'Asia/Jakarta'),
      ('visible_visit', now()-interval '100 days'),
      ('visible_cover', now()-interval '100 days')
    ) seed(event_type, occurred_at)
  `, [invitation, requestId]);

  await asUser(db, customerId);
  const days = await report(30);
  assert.equal(days.length, 30);
  assert.equal(days.reduce((sum, day) => sum + day.visits, 0), 4);
  assert.equal(days.reduce((sum, day) => sum + day.cover_opens, 0), 1);
  assert.equal(days.at(-1).browsers, 2);
  assert.equal(days.at(-2).browsers, 1, "one browser can produce multiple visits in a day");
  assert.equal(days.at(-3).visits, 0, "legacy opens excluded from recent chart");
  await asUser(db, adminId);
  assert.deepEqual(await report(30), days);

  await db.exec("reset role");
  await db.query("select public.archive_old_analytics_events()");
  assert.deepEqual((await db.query(`
    select total_opens::int, cover_opened::int from public.analytics_daily where invitation_id=$1
  `, [invitation])).rows, [{ total_opens: 1, cover_opened: 1 }]);

  await asUser(db, adminId);
  assert.deepEqual((await db.query(`
    select total_opens::int, cover_opened::int from public.get_invitation_analytics_summary($1)
  `, [invitation])).rows, [{ total_opens: 6, cover_opened: 2 }]);
  await db.query("update public.invitations set expires_at=now()-interval '1 second' where id=$1", [invitation]);
  await serviceRole(db);
  assert.equal(await record("visible_visit", "33333333-3333-4333-8333-333333333333"), false);
  await asUser(db, adminId);
  await db.query("update public.invitations set package_key='intimate' where id=$1", [invitation]);
  assert.deepEqual(await report(), []);
});

test("wishes are limited per browser, personal link and invitation, without exposing the session", async (t) => {
  const db = await setupCheckout(t);
  await db.exec("reset role");
  await db.query(`
    update public.invitations set status = 'published', expires_at = now()+interval '1 day',
      settings = '{"features":{"rsvp":true,"wishes":true}}'::jsonb where id = $1
  `, [draftId]);
  const { rows: guests } = await db.query(`
    insert into public.guests(invitation_id, display_name, token)
    values ($1,'Tamu A','token-a'), ($1,'Tamu B','token-b') returning id
  `, [draftId]);
  await db.query("insert into public.wishes(invitation_id,guest_name,message) values ($1,'Lama','Selamat')", [draftId]);
  await db.exec(migration("20261129000006_atomic_public_rsvp.sql"));
  await db.exec(migration("20261225000001_wish_rate_limit.sql"));

  await serviceRole(db);
  const send = (session, guest = null) => db.query(`
    insert into public.wishes(invitation_id, guest_id, guest_name, message, request_session_id)
    values ($1,$2,'Tamu','Selamat',$3)
  `, [draftId, guest, session]);

  for (let i = 0; i < 5; i++) await send(requestId);
  await assert.rejects(send(requestId), /wish_rate_limit/);
  await send(requestId2);

  // A personal link is limited even when the browser session changes.
  for (let i = 0; i < 5; i++) await send(null, guests[0].id);
  await assert.rejects(send(null, guests[0].id), /wish_rate_limit/);
  await send(null, guests[1].id);

  await db.exec("update public.wishes set created_at = created_at - interval '11 minutes'");
  await send(requestId);
  await send(null, guests[0].id);

  // Without a session or link, the whole invitation shares one cap.
  await db.query(`
    insert into public.wishes(invitation_id, guest_name, message)
    select $1, 'Umum', 'Selamat' from generate_series(1, 59)
  `, [draftId]);
  await assert.rejects(send(null), /wish_rate_limit/);
  await send(null, guests[1].id);

  await asUser(db, "");
  assert.ok((await db.query("select id, invitation_id, guest_name, message, created_at from public.wishes")).rows.length > 0);
  await assert.rejects(db.query("select request_session_id from public.wishes"), /permission denied/);

  await asUser(db, adminId);
  const { rows: [wish] } = await db.query("select * from public.wishes limit 1");
  assert.equal((await db.query("update public.wishes set is_visible = false where id = $1 returning id", [wish.id])).rows.length, 1);
  await serviceRole(db);
  await db.query("update public.invitations set settings = jsonb_set(settings,'{features,wishes}','false'::jsonb) where id = $1", [draftId]);
  await assert.rejects(send(requestId2), /Ucapan tidak tersedia/);
});
