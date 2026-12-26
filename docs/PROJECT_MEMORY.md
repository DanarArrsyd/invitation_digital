# Project Memory

Last updated: 26 December 2026 (Asia/Jakarta)

## Purpose

This file records the current Temuraya release and preserves project
history. Read `CLAUDE.md` and the latest checkpoint before changing production,
checkout, or invitation themes. Earlier approved theme references follow:

- `docs/superpowers/specs/2026-09-24-terra-botanica-theme-design.md`
- `docs/superpowers/plans/2026-09-24-terra-botanica-theme.md`
- `docs/superpowers/specs/2026-09-30-midnight-atelier-theme-design.md`
- `docs/superpowers/plans/2026-09-30-midnight-atelier-theme.md`
- `docs/superpowers/specs/2026-10-01-cobalt-riviera-theme-design.md`
- `docs/superpowers/plans/2026-10-01-cobalt-riviera-theme.md`
- `docs/superpowers/specs/2026-10-20-janji-kota-theme-design.md`
- `docs/superpowers/specs/2026-10-21-benang-sriwijaya-theme-design.md`

Current landing and admin references:

- `docs/superpowers/specs/2026-12-26-landing-chooser-design.md`
- `docs/superpowers/specs/2026-12-26-admin-workspace-design.md`

## Checkpoint — 26 December 2026

Application code on `main` and in production is at `146ff69` (PR #66).

- **PR #63, storefront:** brand hero with phone previews, every design in one
  draggable row, an event filter in `?acara=`, full-width sections and a phone
  order bar. The catalogue and detail pages share the new cards.
- **PR #65, order terms:** the owner confirmed 3 working days from complete
  data, up to 2 revisions, and a 50% down payment with the rest due when the
  invitation is published. `src/lib/marketing/service-terms.ts` is the only
  source. The closed checkout still charges the full Rp150.000; decide how the
  down payment works there before opening it.
- **PR #64, admin:** full-width pages, work ordered by the nearest deadline, an
  overview for every invitation, editor sections as tabs, a list-and-form
  catalogue and order tables. It added no migration.
- **PR #66, admin polish:** a real `/favicon.ico` (it used to fall through to
  the invitation page), Geist as the only admin typeface, and a roomier sidebar.

644 tests, lint and a build passed. The admin was checked with sample data from
320 to 1920 px. Public pages, the demos and the admin sign-in redirect were
checked in production; the signed-in production admin still needs a look by the
owner.

**Owner's interface preferences:** full screen width, compact sizes at every
breakpoint, one or two word buttons, one short sentence of help, and a clickable
mockup before a layout change.

### Earlier on 26 December (PRs #56 to #61)

- **PR #56:** published invitations send `noindex`, the wish trigger limits
  public wishes, and the publish page warns when an invitation expires before
  its last event. Migration `20261225000001_wish_rate_limit` is in the
  production ledger as `20261225101926`, which now has 46 entries. Staging was
  paused and does not have it yet.
- **PRs #57 and #61:** `/simulasi`, a clickable order walkthrough with sample
  data. QRIS, virtual accounts and the order status page shown there are plans.
- **PRs #58 to #60:** new layouts for Rona Cetak, Janji Kota and Benang
  Sriwijaya. Their specs in `docs/superpowers/specs/` describe each one.

Those changes passed 637 tests, lint and a build. Each rebuilt theme
passed its 21-page QA matrix. The walkthrough and all eight demos were opened
in production. Checkout and the portal still return 404.

**Open:** the paid pilot still waits on participants, cancellation and refund
rules, a sender domain with SMTP, and how the down payment fits the checkout.
Terra Botanica is the last theme on the old layout. Dependency
patches are pending, and an invitation's expiry cannot be extended from the
dashboard yet.

## Checkpoint — 25 December 2026

Production and `main` are at `785ad59` (PR #54). PR #53 aligned the storefront
and admin styling. PR #54 hides package choices in the admin while the single
offer is on and creates new invitations as Grand. Landing, catalogue, demo and
admin login return 200; checkout and the portal return 404.

A repository cleanup removed unused code, merged local branches and stale
worktrees, and aligned the agent docs with the checkout and portal code. No
product behavior changed. The checkpoint below still describes the database
rollout and what blocks the paid pilot.

## Checkpoint — 30 November 2026

**Production** · [Temuraya](https://invitation-digital-delta.vercel.app) is live
from merge commit `a28e15a` ([PR #52](https://github.com/DanarArrsyd/invitation_digital/pull/52)).
The same commit was redeployed after setting `TEMURAYA_SINGLE_OFFER=1`
in Vercel Production. The production alias points to the storefront with
the heading “Bagikan undangan. Pantau siapa yang hadir.” and Rp150.000.
Landing, catalogue, template detail, demo and admin login returned HTTP 200.
The admin dashboard redirects visitors without a session. Checkout and
the customer portal returned HTTP 404.

**Database rollout** · The production ledger has 45 entries. The release
applied only `20261129000001` through `20261129000008` and
`20261130000001` after restoring a backup into PostgreSQL 17 and rehearsing
the same nine migrations. Production had eight demos, one confirmed
Temuraya admin, and zero checkout orders at verification. The operator's
role was checked in the database. A browser login with the operator's
own account still needs confirmation. Staging has 46 recorded
migrations. Its baseline and Management API timestamps differ from the
production history, so verify the target ledger before preparing any
future migration.

**Commerce and operations**

- The storefront shows one offer at Rp150.000. Keep the accepted payment
  method as a one-time bank transfer to the business account configured in
  the admin dashboard. Single-offer copy and pricing live in
  `src/lib/marketing/single-offer.ts`. The historical package pricing and
  down-payment terms in earlier checkpoints apply to the legacy storefront.
- Checkout stores price and bank-account snapshots for each order.
  Operators verify the transfer before creating the draft and approving
  customer access. For a closed pilot, the server validates an invitation
  code against the participant's email and configured SHA-256 digest.
- The customer portal includes orders, guest management, CSV import and
  export, manual WhatsApp distribution, RSVP, and access statistics.
  Customers can request an OTP after the operator approves access.
  Staging used an Ethereal inbox and synthetic data. A production sender
  and an approved participant list are still pending.
- Keep production checkout and portal closed until the owner approves
  activation, service terms, cancellation and refund rules, and SMTP.
  Before enabling the pilot, use an empty invite map to allow the
  operator to set up the business account while blocking new orders.
  When pausing new orders during the pilot, deactivate the account to
  keep the admin order queue available.
- Preserve the database role checks and new RSVP contract in any rollback.
  Retain the existing invitation URLs and package entitlements.

**Verification** · A clean install, 613 tests, lint, typecheck, build, and
Vercel Preview passed for the release candidate. Chrome at 390 px rejected
a wrong pilot code and accepted the valid email/code pair with a staged
Rp150.000 receipt. The synthetic checkout and OTP fixtures were cleaned up.
The release dependency audit reported 0 critical, 0 high, and 5 moderate.

**Resume** · Confirm operator login first. Obtain the outstanding business
and SMTP decisions before opening the paid pilot. See the
[admin authorization runbook](operations/admin-authorization.md),
[checkout runbook](operations/checkout.md), and
[customer portal runbook](operations/customer-portal.md).

## Historical checkpoint — 7 November 2026, PR #48

Verified on 2026-11-07 against `origin/main`, Supabase and the Vercel
Production deployment. The earlier 7 November checkpoint below still holds
for templates, database, Phase 9 and owner to-dos, except where this section
updates it.

**Production:** `main` is at `7848b77` (PR #48, merged 2026-11-07), deployed
and Ready on `invitation-digital-delta.vercel.app`. Working branch for this
Claude Cloud session: `claude/adoring-fermi-zc66ck`, reset to `main` after
the merge.

**PR #48: marketing site ready for Instagram promotion traffic.**

- Instagram link: stored in the database, not code. Production
  `site_settings.instagram_url` was changed by SQL from
  `https://www.instagram.com/danar_arrsyd/` to
  `https://www.instagram.com/inv_temuraya/`. Admin Situs → Kontak edits it.
- The Signature badge reads "Rekomendasi kami". "Paling dipilih" was removed
  because no sales data supports it; do not reintroduce popularity claims
  without data.
- FAQ (`src/components/marketing/faq.ts`) is `buildFaqItems(templates)`. The
  non-wedding answer is built from catalogue `event_types`, so it changes when
  a template gains event types. Today: Janji Kota and Benang Sriwijaya cover
  every event type; the other six are wedding only.
- Order terms live in `src/lib/marketing/service-terms.ts`: 3 working days
  from complete data, up to 2 revisions, 50% down payment with the balance at
  publish. They appear under the package grid (landing and template detail)
  and as the first FAQ item. Change them only there.
- WhatsApp source attribution: every marketing WhatsApp button goes through
  `OrderLink` (client component) and `buildOrderWhatsAppUrl`. The server
  renders the default message; after hydration the link appends
  `(Sumber: <utm_source>/<utm_campaign>)` from the URL or `sessionStorage`
  (`temuraya:visit-source`). UTM values are cleaned to `[a-z0-9._-]`, max 60
  characters. Hero has no WhatsApp button (left as designed).
- Vercel Web Analytics: `@vercel/analytics` in the root layout through
  `src/components/analytics/web-analytics.tsx`. `beforeSend` drops `/admin/*`
  and strips `guest` and `to` from URLs so guest tokens and names never reach
  Vercel. WhatsApp clicks send a `wa_click` custom event (`paket`, `source`),
  which Vercel records only on Pro/Enterprise.
- Tests: 584/584 pass; new `tests/order-link-source.test.mjs` covers
  hydration without mismatch, source persistence, blocked storage, the click
  event and analytics redaction.

**Security update (same PR as this checkpoint, 8 November 2026):** `next`
16.3.5 → 16.4.2 and `zod` 4.6.2 → 4.6.7, `eslint-config-next` follows
`next`. 16.3.5 had critical advisories (RCE in `next/og` ImageResponse, in
Image Optimization and in `use cache`; SSRF in Image Optimization; cache
poisoning), all fixed by 16.4.1+. Remaining `npm audit --omit=dev` findings
come only from tooling: the `shadcn` CLI (runtime uses only its CSS), the
Sentry build plugin and ESLint. Deferred: `@sentry/nextjs` 11.11.0 (moderate,
build tooling) until it is two weeks old; consider moving `shadcn` to
`devDependencies`. Supabase advisors: `queue_invitation_deletion` being
callable by `authenticated` is intentional (it checks admin inside); leaked
password protection is off (dashboard Auth setting).

**Promotion links:**

- `https://invitation-digital-delta.vercel.app/?utm_source=instagram&utm_campaign=poster-uts`
- `https://invitation-digital-delta.vercel.app/?utm_source=whatsapp&utm_campaign=status-uts`

**New owner to-dos:**

- Enable Web Analytics in the Vercel dashboard (project `invitation-digital`
  → Analytics → Enable). Until then the analytics script loads without
  recording anything.
- Confirm the Vercel plan. On Hobby, `wa_click` is not stored; the source is
  still visible in each incoming WhatsApp message.
- Real-phone check of the promotion links: the WhatsApp message must end with
  the source, and a fresh tab on `/` must keep the default message. The
  client-side step was verified only in jsdom tests, because this cloud
  container cannot open Vercel hosts in a browser.

## Checkpoint — 7 November 2026 (state before PR #48)

Verified on 2026-11-07 against `origin/main`, Supabase and the branch list.

**Production:** `main` is at `fbe7889` (PR #46, merged 2026-10-21). Every
remote branch (`codex/*`, `claude/relaxed-davinci-9i8qkb`,
`design/terra-identity-at0kh3`) is fully merged; nothing is in review.
Working branch for Claude Cloud sessions: `claude/relaxed-davinci-9i8qkb`,
reset to `main` after each merge.

**Templates (8, all registered, listed in the catalogue with a demo):**

| # | Slug | Direction | PR |
|---|---|---|---|
| 1 | `nusantara-ivory` | Modern Nusantara editorial, ivory and gold (cover refreshed in #46) | #14, #17, #46 |
| 2 | `terra-botanica` | "Herbarium Cinta" botanical journal | #15 |
| 3 | `midnight-atelier` | "Malam di Ballroom" | #16 |
| 4 | `cobalt-riviera` | "Surat Cinta dari Mediterania" | #18 |
| 5 | `kelir-kencana` | Wayang kulit, "Pagelaran Semalam Suntuk" | #28–#30 |
| 6 | `rona-cetak` | Contemporary two-colour printed suite | #40 |
| 7 | `janji-kota` | Urban documentary wedding | #45 |
| 8 | `benang-sriwijaya` | Palembang songket thread, ivory and mangosteen | #46 |

**Database (Supabase `kcmddkxpwhphyqynghsl`):** all repository migrations are
applied, the last being `benang_sriwijaya_theme` and `benang_sriwijaya_demo`
(2026-10-21). It holds 8 demo invitations, one per theme, and **0 customer
invitations**. The full developer seed (`supabase/seed/demo-content.sql`)
deletes every demo first; never run it against production. Use the targeted
per-theme demo migrations instead.

**Merged since the 5 October checkpoint:**

| PR | What |
|---|---|
| #28–#30 | Kelir Kencana, 1000 px wayang figures (owner-cleared for commercial use), per-demo `eventTypes` in `scripts/demo` |
| #31 | Catalogue cards fill their grid cell |
| #32 | Drawn action icons (`src/themes/shared/action-icons.tsx`); no ↗/↓ text arrows in themes (test-guarded) |
| #33 | Admin editor and list redesign (DESIGN §27a: `SettingsSection`, `Panel`, `FileDrop`, `UnsavedHint`, readiness header, list with counts and "Acara terdekat") |
| #34–#39 | Phase 9 sub-project 0: template readiness audit (QA matrix, rounds A–C, event-type copy deck) |
| #40 | Rona Cetak theme |
| #41 | Wish dates rendered in the invitation time zone |
| #42 | Error monitoring (Sentry, error-only, private-data scrubbing) |
| #43 | Data lifecycle: raw analytics kept 90 days, daily aggregates kept; Supabase Cron `archive-analytics-events-daily` |
| #44 | Guarded manual invitation deletion with a durable Storage cleanup queue |
| #45 | Janji Kota theme |
| #46 | Benang Sriwijaya theme and Ivory cover refresh |

**Phase 9 (Commercial Hardening) progress** (`docs/ROADMAP.md`):

0. Template readiness audit: done (#34–#39).
1. Error monitoring: done (#42).
2. Data lifecycle: done (#43 retention, #44 deletion).
3. Abuse guards: **next**, not started.
4. Legal: not started.
5. Vercel/Supabase plan review: not started.

**Owner to-dos still open:**

- Sentry source maps: add a scoped `SENTRY_AUTH_TOKEN`, `SENTRY_ORG` and
  `SENTRY_PROJECT` to Vercel (`docs/operations/error-monitoring.md`).
- Backups: Supabase is on Free (no downloadable backups). Before the first
  real customer, take and restore-test a separate database and Storage backup
  (`docs/operations/data-lifecycle.md`).
- Turnstile rejects per-deployment Preview hostnames; test forms on
  production or stub `window.turnstile`.
- Real-phone check of `/demo/<slug>` for every template, especially birthday
  and aqiqah copy.
- End-to-end dry run of the first customer flow (create, publish, guest
  links, RSVP/wishes with Turnstile, moderation, expiry) on production.
- Planned follow-up from #33: select several guests to copy links or send by
  WhatsApp (not built).

**Deferred:** Midnight's gold-line chandelier; minor round-C items listed in
the 13 October checkpoint.

## Checkpoint — 20 October 2026 (Janji Kota PR review)

`codex/janji-kota-theme` adds a seventh registered theme with an urban
documentary wedding direction. The theme keeps all 18 public capabilities,
the shared invitation data contract, six invitation types, and the existing
server actions. Its fonts, fictional demo content and images, catalogue
screenshots, OG style, and targeted idempotent catalogue/demo migrations are
included. PR #45 has a Ready Vercel Preview. The migrations have not been
applied to the remote database. The regenerated developer seed deletes all
demos and must not be used for production activation. No real customer
invitations were created. The 21-page
theme QA matrix passed with no failures; the full test suite passed 564/564,
as did typecheck, lint, and the production build. Production activation and
merge are pending review.

## Checkpoint — 16 October 2026 (Phase 9: data lifecycle in progress)

PR #42 was merged as `805ad9f` and the Production Vercel
deployment is Ready; the public root returned HTTP 200. Preview browser and
local server Sentry events were verified with redaction. Production has DSNs
configured but no synthetic error was sent. Source-map upload still needs a
scoped Sentry token; Preview Turnstile rejects per-deployment hostnames.

Phase 9 sub-project 2, data lifecycle, is now on `codex/data-lifecycle`. Owner
policy: keep expired invitation data and media until deliberate admin deletion;
retain raw analytics for 90 days, preserving only anonymous daily counts. The
implementation and rollout notes are in `docs/operations/data-lifecycle.md`.
PR #43 was merged as `987bed7`; its Supabase migration was applied before
merge, and Vercel Production returned HTTP 200 for the landing page, catalogue,
and Ivory demo. The next PR is manual invitation deletion on
`codex/invitation-deletion`, with a durable Storage cleanup queue. Do not merge
without owner approval, since `main` deploys Production.

## Checkpoint — 15 October 2026 (Phase 9: error monitoring in review)

Theme work through Rona Cetak is merged on `main` (`c4d7250` when this branch
started). Phase 9 sub-project 1 is on `codex/error-monitoring` for review; it is
not yet merged or active in production. The design is
`docs/superpowers/specs/2026-10-15-error-monitoring-design.md`, and setup and
triage are in `docs/operations/error-monitoring.md`.

The integration covers unexpected browser and server exceptions through the
Sentry Next.js SDK. Event delivery requires owner-provided Sentry DSNs; absent
DSNs leave it disabled. Before merge, verify one controlled browser and server
exception on a protected preview, inspect payload redaction, and configure a
new/regression issue alert. Ask the owner before merging because `main`
auto-deploys production. Continue with Phase 9 data lifecycle only after this
sub-project is merged and activated.

## Checkpoint — 13 October 2026 (Phase 9: template audit done)

Phase 9 "Commercial Hardening" (`docs/ROADMAP.md`) runs as sub-projects. There
are no customers and no promotion deadline yet; the owner wants a tidy
foundation first. Order agreed on 2026-10-11:

0. Template readiness audit. **Done.**
1. Error monitoring. **Next**, starting with brainstorming.
2. Data lifecycle.
3. Abuse guards.
4. Legal.
5. Vercel/Supabase plan review.

The audit followed the spec
`docs/superpowers/specs/2026-10-11-template-readiness-audit-design.md`, with
one plan per round in `docs/superpowers/plans/2026-10-1[1-3]-*`. The findings
report is `docs/qa/2026-10-template-audit.md`.

| PR | What |
|---|---|
| #34 | Small fixes before Phase 9 |
| #35 | QA matrix tool: `/qa-matrix/[theme]` dev route, `npm run qa:matrix` runner, fixture builder |
| #36 | Round A, technical (§28): reduced-motion hydration fix in Midnight, Cobalt and Kelir; Kelir gold contrast; readiness and hydration tests |
| #37 | Round B, visual on phones: "Buka Undangan" on the first screen on short screens; nav labels fit at 320 px; "Live" nav label; no hex codes on dress-code swatches; drawn lightbox arrows |
| #38 | Round C, event types: shared copy deck `src/themes/shared/event-copy.ts` so each type reads as its own invitation; Terra specimen per type; neutral Ivory hero alt |

Production runs `main` `6c24c6d` (PR #38), deployed 2026-10-13. Core QA matrix
results:

- before the audit: 105 pages, 43 with failures;
- after round C: 105 pages, 0 with failures.

`npm test` passes 528/528.

Open items:

- B10: on Ivory in landscape at 844×390 the button sits 18 px below the
  fold. Won't fix; the gate scrolls.
- Owner to-do: a real-phone check through `/demo/<slug>`, especially the
  birthday and aqiqah copy.
- Deferred minors from round C:
  - the event-copy test doesn't assert that Kelir's closing fallback, the
    wishes prompt and the countdown heading are present;
  - Ivory `CoverGate`'s eyebrow type can narrow to `string`;
  - Ivory's parent-name filter doesn't trim.

Rules added for new templates (`docs/DESIGN.md` §28):

- Take event-type copy from `eventCopy` / `parentLineFor`.
- Run the QA matrix before review.

## Checkpoint — 5 October 2026 (Temuraya launch session)

Merged to `main` and deployed to production in this order (each merge
approved by the owner; branch `design/terra-identity-at0kh3` reset to `main`
after every merge):

| PR | What |
|---|---|
| #19 | Database cleared of demo customer data (themes and admin kept) |
| #20 | Admin redesign (forest/paper shell, dashboard, invitation list) |
| #21 | Brand renamed to Temuraya |
| #22 | Marketing site: landing, `/template`, `/template/[slug]`, `/demo/[slug]`, admin "Situs Temuraya" CMS |
| #23 | Demo invitation for every template and package, "Sample N" images, catalogue screenshots |
| #24 | Performance pass, gapura logo and icons, share banners (OG images) |
| #25 | Bottom nav tiered per package (Intimate 5 / Signature 7 / Grand 9) |
| #26 | Turnstile explicit render; demos need no token; Indonesian form errors |
| #27 | Session checkpoint and New Template Checklist (`docs/DESIGN.md` §28) |
| #28–#30 | Kelir Kencana template, 1000 px wayang figures, catalogue shots and per-demo event types |
| #31 | Template catalogue cards fill their grid cell |
| #32 | Drawn action arrows instead of text arrows in every theme |
| #33 | Admin editor and invitation list redesign |

Production runs `main` `c7c1b95` (PR #33), verified 2026-10-11. On that date
all five templates × three packages on `/demo/[slug]?paket=` showed bottom-nav
stops exactly per `NAV_SECTIONS_BY_PACKAGE` (Intimate 5, Signature 7, Grand 9),
each with its icon. `/demo/[slug]` without `?paket=` stays on Signature (owner
decision); the demo rows hold Grand-sized content so `?paket=grand` can show
every section.

Rules for future templates are collected in `docs/DESIGN.md` §28 (New
Template Checklist). Read it before starting a template.

Owner to-do (outside the repo): all closed by the owner on 2026-10-05
(empty invitation `112e7d3e…` deleted and migration
`20261005000002_drop_theme_demo_column.sql` applied, both verified in the
database; Turnstile hostnames, domain purchase with `NEXT_PUBLIC_SITE_URL`,
PDKI check and the optional JWT signing keys reported done by the owner).

Working notes:

- Template QA matrix (2026-10-11): `npm run qa:matrix` against `npm run dev`;
  dev-only route `/qa-matrix/<theme>?paket=&jenis=&kondisi=&to=`, output in
  `qa-output/` (gitignored). It replaces the throwaway `src/app/qa-fixture`
  pages for template checks.
- Destructive SQL (DELETE/DROP/TRUNCATE) through the Supabase MCP waits for
  owner confirmation and times out; give the owner the SQL instead.
- This sandbox cannot reach Supabase, Vercel or Cloudflare over plain HTTP:
  local `next build` fails at prerender (code and types still check), use
  the Vercel MCP (`web_fetch_vercel_url`) to inspect deployments, and stub
  `window.turnstile` in Playwright to test forms.
- Marketing and demo data use `unstable_cache` (`revalidate 600`). Right
  after a deploy, pages can show data cached by the previous build for up to
  10 minutes; Vercel's tag invalidation API does not reach this cache.
- Screenshots and QA fixtures go under `src/app/qa-*` (listed in
  `.git/info/exclude`) and are deleted afterwards; run `npx next typegen`
  (or remove `.next/dev/types`) after deleting a route.

## Kelir Kencana (5 October 2026, PRs #28–#30)

Fifth template, wayang kulit "Pagelaran Semalam Suntuk". Spec:
`docs/superpowers/specs/2026-10-05-kelir-kencana-theme-design.md`; approved
through the claude.ai mockup "Kelir Kencana Mockup" (v5). Code in
`src/themes/kelir-kencana/` (prefix `kk-`), fonts Mea Culpa / Marcellus /
Gelasio, share style `mea-culpa`, demo "Ratri & Galih", catalogue screenshots
in `public/demo/kelir-kencana/`, test `tests/kelir-kencana.test.mjs`.

- Wayang figures are owner-supplied PNGs saved as
  `public/themes/kelir-kencana/wayang-satria.webp` (groom side) and
  `wayang-putri.webp` (bride side), trimmed from the owner's 1000 px
  originals (supplied after PR #28). The owner confirmed on 2026-10-05
  that they may be used commercially.
- PR #28 merged (`7876f3d`). Migration `kelir_kencana_theme` and the Kelir
  demo block were applied to production on 2026-10-05 (event types
  wedding, engagement, aqiqah, birthday, graduation). Since PR #30 each demo
  in `scripts/demo/content.mjs` carries its own `eventTypes`, and
  `build-seed.mjs` writes them, so a full reseed keeps Kelir's five types
  (regenerated with no diff on 2026-10-11).

## Product decisions that must survive future sessions

- The platform is a reusable invitation product, not a one-off wedding site.
- 2026-10-05 forms: `TurnstileWidget` loads `api.js?render=explicit`, renders
  on every mount, removes on unmount and resets after each submit (tokens are
  single-use). Auto-render only scanned the first page load, so forms that
  mounted later sent no token and guests saw a raw Zod message. The token is
  checked after the demo short-circuit; a missing token on a real invitation
  returns "Verifikasi keamanan belum selesai. Tunggu sebentar, lalu kirim
  lagi."
- 2026-10-05 nav per package: the bottom bar no longer caps at five by
  priority (that dropped Mempelai on Signature/Grand). Stops are tiered per
  package in `src/lib/packages/nav-sections.ts`: Intimate 5 (Beranda,
  Mempelai, Acara, RSVP, Kado), Signature 7 (+Galeri, Ucapan), Grand 9
  (+Cerita, Live). The loader passes `invitation.navSections`, not the
  package key (the public payload must not reveal the package). Phone bars
  scroll sideways inside themselves past five; DESIGN.md §12a updated.
- 2026-10-05 share banners: every shared link shows a 1200×630 banner.
  Invitation links (`/[slug]`) use the invitation's theme colours, names,
  date, venue and cover; `/template/[slug]` and `/demo/[slug]` show the
  template's screenshots; `/template` shows the catalogue; everything else
  uses the static `src/app/opengraph-image.png`. Kit: `src/lib/og/`
  (share-styles, banners, assets with sharp re-encoding so WebP uploads
  work). Fonts are static woff copies in `assets/og-fonts/`. A new theme
  needs an entry in `src/lib/og/share-styles.ts` (a test enforces it);
  without one it falls back to the Temuraya style.
- 2026-10-05 performance + logo: the brand mark is the "gapura" (double
  arch framing a T, brass star at the apex), component
  `src/components/brand/temuraya-mark.tsx`; `node scripts/brand/render-icons.mjs
  <chromium>` regenerates `src/app/icon.svg`, `apple-icon.png` and the site
  `opengraph-image.png`. Tokens `--tr-brass` / `--tr-brass-soft`. Perf rules:
  the proxy skips marketing routes and only refreshes Supabase auth under
  `/admin` (public invitations just get the `session_id` cookie); admin auth
  goes through the request-cached `getCurrentAdmin()` (getClaims), never
  separate `getUser()` calls per layout; admin has `loading.tsx` skeletons;
  theme images use `isOptimizableImage()` so bucket uploads are resized by
  next/image (three themes used to ship originals). Migration
  20261005000003 adds the FK indexes and scopes public read policies to anon.
- 2026-10-05 demo content: every template has a demo invitation (Grand,
  3 events, 12 gallery photos, stories, gifts, 4 sample wishes, dress code)
  with "Sample N" placeholder images in `public/demo/<theme>/` and real
  theme screenshots `screen-1..3.jpg` for the catalogue. Source of truth:
  `scripts/demo/content.mjs`; `node scripts/demo/images.mjs <chromium>`
  redraws the placeholders, `node scripts/demo/build-seed.mjs` rewrites
  `supabase/seed/demo-content.sql` (idempotent, replaces demo invitations
  only). `getMediaPublicUrl` returns paths starting with "/" unchanged so
  these static files work without Storage.
- 2026-10-05 marketing site: `/` is the Temuraya landing (no longer a
  redirect to `/admin`), plus `/template`, `/template/[themeSlug]` and
  `/demo/[themeSlug]?paket=&to=`. Content is managed in admin "Situs
  Temuraya" (catalogue, package prices, WhatsApp contact). Demos are
  invitations with `is_demo` (one per theme), hidden from `/[slug]`,
  dashboards and analytics; their RSVP/wishes succeed without writing.
  Never add a foreign key from `themes` to `invitations` (PostgREST embed
  ambiguity broke production for a few minutes on 2026-10-05). Spec and
  plan: `docs/superpowers/{specs,plans}/2026-10-05-temuraya-landing*.md`.
  Demo invitations, screenshots and taglines were filled in #23 (owner may
  later swap the "Sample N" images for Canva photos). Migration
  `20261005000002_drop_theme_demo_column.sql` ran in production on 2026-10-05.
- 2026-10-05 brand: the platform is named **Temuraya** (temu raya). Owner
  chose it for being event-agnostic. `temuraya.com` and `temuraya.co` were
  available (Vercel registry check), `.id` / `.co.id` unchecked (`.co.id`
  needs business documents). Alternatives considered: Hadiraya, Jumparaya,
  Sambutraya, Hadirin. Known risk: loose association with the Temu app.
  Admin login, sidebar and metadata renamed to Temuraya; the "T" monogram
  was replaced by the gapura mark in #24. Pending: buy domain, PDKI
  trademark check.
- 2026-10-05 admin redesign (layout replaced by PR #64, palette kept): the admin shell follows the login page palette
  (forest #1f2b25, paper #f4f5f1, ink #17201b, sage #53634e) through a
  `:root:has([data-admin-theme])` token override in `globals.css`, so shadcn
  components and portals restyle without touching public themes. Dashboard =
  forest banner with key numbers, "Perlu ditindaklanjuti" (expiring, drafts,
  live without guests) and "Terakhir diubah" with tamu/RSVP/ucapan counts.
  Invitation list = rows with search (`?q=`, matched in memory on title/slug)
  and status pills. Editor sections live in `components/admin/editor-sections.ts`;
  below md they also show as a scrolling tab strip.
- 2026-10-04: "Rayhana & Febri" (`rayhana-febry`) and `sample-1..3` were demo
  data, never a real customer. The owner had all invitation content, responses
  and analytics deleted; only `themes` (4 rows), `profiles` and the admin auth
  user remain. The pilot seed migration now only upserts the Nusantara Ivory
  theme. Older notes below that mention these slugs are history.
- Packages are named **Intimate**, **Signature**, and **Grand**.
- Package availability and normalized public data stay upstream of themes.
- Every public feature or layout added to one registered theme must be
  represented in **all registered themes** through the canonical typed section
  contract. Presentation may differ; capability parity may not.
- Existing themes must remain visually unchanged unless shared behavior
  requires a tested parity fix.
- Terra Botanica uses the approved **Editorial Garden** direction: Herr Von
  Muellerhoff / Courier Prime / Spectral, the Herbarium Cinta palette (see the
  2026-10-03 identity spec), asymmetrical editorial composition,
  restrained custom botanical marks, and no generic SaaS-card styling.
- Midnight Atelier uses the approved **Malam di Ballroom** direction (Oct 2026,
  replacing dark cinematic couture): Imperial Script / Bodoni Moda italic /
  Jost, the Tinta/Oxblood/Champagne/Mutiara/Asap palette (see the 2026-10-03
  identity spec), programme-led composition, light drawn only as spotlight
  and picture lights, and no generic black-and-gold styling.
- Cobalt Riviera uses the approved **Surat Cinta dari Mediterania** direction
  (Oct 2026, replacing the sunlit destination editorial): Corinthia /
  Familjen Grotesk / Newsreader italic, the Kobalt/Porselen/Tinta laut/Jeruk/
  Citron/Kolam palette with a Senja sky (see the 2026-10-03 identity spec), a
  receding-wave cover, wave dividers, a morning-to-sunset sky, a postmark on
  the RSVP and a message in a bottle for wishes. Flat colour only: no
  gradients, shadows, glass or rounded cards; shells, palms and flight paths
  stay out.
- Sponsorship is only a reserved package entitlement. There is no public
  sponsorship data model or UI in this plan.
- Themes receive normalized data and never query Supabase directly.
- Missing optional data renders nothing or an intentional sparse composition;
  never invent customer data.
- Do not push, deploy, or apply a remote Supabase migration without a separate
  explicit user request.

## Working location and repository state

The repository is `github.com/DanarArrsyd/invitation_digital`; `main` is the
source of truth and the production branch (merges auto-deploy on Vercel).
Local clones live at `/Users/ekadanararrasyid/Developer/invitation_digital`
(since October 2026) and formerly `/Users/ekadanararrasyid/VS Code/invitation_digital`.
Always `git fetch` and compare with `origin/main` before resuming: on
2026-10-11 a local clone 19 PRs behind led a session to redo Terra work that
had shipped in PR #15. Remote branches on 2026-10-11: `main` and
`design/terra-identity-at0kh3` only (merged branches were deleted). Phase 9
work uses one `feat/…` branch per PR; delete it after the merge.

History: the themes were originally built inside a parent `VS Code`
repository under the `invitation_digital/` prefix (the Codex worktree
`~/.codex/worktrees/package-entitlements` still points there). That history
was imported with `git subtree split` and merged in PR #4; the `codex/*`
branches were then deleted. Do not resume work in the old worktree.

Work happens on a feature branch from `main`, merged through a pull request
after lint, typecheck, tests and build pass.

Terra's final verified behavior commit is `3abb1e3c`. Midnight Atelier Tasks
1–7 end at `7644883d`; Task 8 ends at `a788711d`; Task 9 ends at `17964b00`.
Its gate passes 201/201 tests plus lint, TypeScript, diff, and production build,
with hydrated browser coverage recorded below.

Cobalt Riviera Task 1 design specification ends at `582da847`. Its approved
implementation plan is the active work on branch `codex/cobalt-riviera-theme`.
The spec is the visual source of truth. Agents may improve composition within
its upgrade rule but may not introduce a new motif or interaction model without
updating the spec and receiving user approval.

## Current architecture and data flow

Keep the following ownership chain intact:

```text
public route
  → resolve invitation publication/expiration and guest
  → normalize public invitation data
  → apply Intimate/Signature/Grand entitlements upstream
  → ThemeRenderer resolves invitation.theme.slug
  → registered theme receives PublicInvitation + Guest
  → buildThemeViewModel derives shared presentation values
  → theme composes its own markup and visual language
  → shared hooks own reusable browser/action behavior
  → existing server actions validate, verify Turnstile, and write data
```

Key boundaries:

- `src/themes/section-contract.ts` owns the canonical 18 public capabilities.
  Every registered theme lists every key explicitly; never generate a manifest
  from the canonical list.
- `src/themes/registry.ts` maps a normalized theme slug to its component,
  preview metadata, category, and explicit manifest.
- `src/themes/ThemeRenderer.tsx` is the only public theme resolver. Unsupported
  slugs retain the existing safe fallback.
- `src/themes/shared/view-model.ts` owns shared derived presentation data such
  as couple name, guest name, primary event, a validated WIB countdown instant,
  calendar event, dress code, and hero/closing images.
- `src/themes/shared/calendar.ts` owns event date/time validation, calendar
  eligibility, WIB timestamp conversion, and pure Google Calendar/ICS generation.
- Shared hooks own cover/audio/focus/analytics, active-section navigation,
  RSVP/wish action state and pagination, pending-error input recovery, and
  clipboard feedback.
- `src/themes/shared/external-url.ts` owns the HTTP(S)-only boundary for Maps
  and livestream actions across every registered theme.
- Theme directories own markup, spacing, typography, ornaments, responsive
  composition, and visual feedback only. They do not query Supabase or
  duplicate package, validation, calendar, or server-action logic.
- Cross-theme rules from the owner (Oct 2026), binding for every current and
  future template:
  - Calendar actions live only in the countdown section, from the primary
    event (`buildThemeViewModel().calendarEvent`); events show Maps only. The
    section renders calendar-only when there is no countdown target.
  - Floating/route navigation shows a theme-drawn SVG icon per item, mapped
    from the item's `section` key, next to the visible label (Ivory
    `FloatingNav`, Terra/Midnight/Cobalt `components/NavIcon.tsx`).
  - Person roles are a fixed admin choice (`src/lib/invitations/person-role.ts`)
    and public data normalizes stored roles to lowercase keys; themes label
    parents "Putri dari"/"Putra dari" from them. Name headings are never
    capped by a `ch` reading measure.
  - Mobile responsive UI rules (DESIGN.md §9 and §12a): the bottom nav holds
    at most 5 items picked by `pickNavItems` (`themes/shared/nav-priority.ts`),
    spans the width with equal items, never scrolls sideways, icon
    `clamp(18px, 5.2vw, 22px)` over a label of at least 11px, items at least
    52px tall, safe-area offsets, and content reserves bottom space for it.
  - Hero: the pre-wedding photo is 3:4 in every template; on mobile the title
    block comes first and the photo below it.
- `listActiveThemes()` remains the admin theme source. The registry is not an
  admin catalogue and no second theme list should be introduced.

## Cobalt Riviera construction map

`CobaltRiviera.tsx` consumes `buildThemeViewModel()` once and composes the
fourth visual system from the same normalized invitation contract:

```text
CoverGate — receding waves (Ombak surut), guest personalization, music and focus handoff
  ├─ Hero + quote — panoramic or typographic horizon opening
  ├─ Couple + parents — offset resort editorials and social credits
  ├─ Itinerary — events, Maps, countdown + calendar, dress code, livestream
  ├─ Story — ordered folio with complete text-only entries
  ├─ Gallery — panoramic anchor plus ceramic mosaic
  ├─ RSVP — large checked color fields; "Diterima" postmark naming the submitted attendance
  ├─ Wishes — route-separated notes; a sent wish sails away in a bottle
  ├─ Gifts — flat folio receipts with truthful shared clipboard feedback
  └─ Closing — Cobalt conclusion through the shared image fallback chain
```

Cobalt uses Kobalt `#1D3E9E`, Porselen `#F7F4EC`, Tinta laut `#0E2350`,
Jeruk `#E8743B` (fills, rules and the postmark ring; text uses
`--cr-tangerine-ink` `#9A3D14`), Citron `#E9D35B`, Kolam `#8EC5D6`, and Senja
`#F8DCC4`, the sunset sky behind the porcelain chapters. Corinthia carries
couple names, Newsreader italic the headings and numerals, Newsreader the body
(17px) and Familjen Grotesk the spaced-capital labels. The registry preview
uses Kobalt, Porselen and Jeruk. The catalogue migration is
`20261002000001_cobalt_riviera_theme.sql`; it is a single slug upsert that
preserves an existing row ID and all invitation foreign-key references.

## Cross-template feature workflow

When adding a feature or layout capability to any template, follow this order:

1. Decide whether it is a new public capability or a new presentation of an
   existing capability. If new, add one canonical key to the section contract.
2. Update the explicit manifest for **every** registered theme. TypeScript must
   fail until no theme is missing the key.
3. Add/normalize the data and package entitlement upstream. Themes must not
   contain package names, database queries, or customer-specific defaults.
4. Put reusable calculations and interaction state in `src/themes/shared/`.
   Keep only theme-specific DOM/CSS/ornaments inside each theme package.
5. Implement the user outcome in Ivory, Terra, Midnight, and every future
   registered theme. Layouts may express different art directions, but no
   template may silently lose the feature.
6. Add cross-theme behavioral tests for feature gating, empty/error states,
   payloads, accessibility, and package parity. Source-text assertions alone
   never prove parity.
7. Run focused RED/GREEN, the full suite, lint, TypeScript, production build,
   and representative visual checks before review.
8. Update architecture/design documentation and, for a brand-new theme, add an
   idempotent database catalogue migration with an explicit rollout/rollback
   sequence.

Never solve parity by copying shared business logic between theme folders.

## Midnight Atelier construction map

`MidnightAtelier.tsx` consumes the shared normalized data and composes a
distinct couture programme from the same canonical capabilities:

```text
CoverGate — champagne toast, guest personalization, music and focus handoff
  ├─ Hero — cinematic image or intentional dark sparse state
  ├─ Couple + parents — left-aligned editorial portrait spread
  ├─ Programme — events, maps, countdown + calendar, dress code, livestream
  ├─ Story — couture narrative sequence, including text-only entries
  ├─ Gallery — contact-sheet composition for sparse or full collections
  ├─ RSVP — Lacquer interaction using shared action state and Turnstile
  ├─ Wishes — Pearl guestbook using shared action and pagination behavior
  ├─ Gifts — dark ledger with shared clipboard feedback
  └─ Closing — restrained cinematic conclusion
```

Midnight uses Tinta `#14121A`, a lifted Tinta `#1E1A24` for layered
surfaces, Oxblood `#5E1A22`, Champagne `#D8C08A`, Mutiara `#EDE6DA` and Asap
`#6E6873` (rules only; small secondary text uses `--ma-smoke-ink` `#A9A2AD`).
Imperial Script carries couple names, Bodoni Moda italic the headings, Jost
the body (17px) and spaced-capital labels. Radial light appears only in the
heading spotlight and the gallery picture lights; no other gradients, fake
foil, stars or SaaS cards. Guest-facing labels are Bahasa Indonesia. Optional
content must disappear cleanly, and nonessential motion must honor reduced
motion preferences.

## Terra Botanica construction map

`TerraBotanica.tsx` consumes `buildThemeViewModel()` once, builds navigation
from actual enabled content, and composes the invitation in this order:

```text
CoverGate — photo-free opening, guest personalization, music and focus handoff
  ├─ tb-beranda      Hero — image-led journal opening or botanical sparse state
  ├─ Quote           Optional opening quote; no empty section
  ├─ tb-mempelai     Couple + parents + optional Instagram
  ├─ tb-acara        The Gathering — all readable event rows
  │    ├─ maps       Valid HTTP(S) URL and enabled feature only
  │    └─ calendar   Valid supplied positive same-day interval only
  ├─ tb-countdown    WIB countdown; clamps/stops at zero
  ├─ tb-dress-code   Description and group label carry the guidance; swatches are decorative (owner decision 2026-10-12)
  ├─ tb-cerita       Travel-journal stories, including text-only entries
  ├─ tb-galeri       Organic collage for sparse or package-capacity galleries
  ├─ tb-livestream   Enabled feature plus usable event URL only
  ├─ tb-rsvp         Shared action state + Turnstile, Terra presentation
  ├─ tb-ucapan       Shared action/pagination, latest edits survive errors
  ├─ tb-kado         Shared clipboard feedback; no false “Tersalin” state
  └─ tb-penutup      Conclusive Moss closing with image fallback chain
```

Capabilities such as parents, maps, calendar, and Instagram may be visually
grouped with an adjacent chapter, but remain independently represented by the
canonical manifest and feature tests. Disabled or empty optional capabilities
must produce no dead navigation target and no decorative gap.

## Terra Botanica design grammar

### Visual identity

- Direction: **Editorial Garden** — intimate field journal, contemporary and
  organic, not rustic-boho and not a recolored Ivory clone.
- Direction since Oct 2026: **Herbarium Cinta** — the couple's pressed-flower
  herbarium (spec `docs/superpowers/specs/2026-10-03-theme-identity-redesign-design.md` §5).
- Type: Herr Von Muellerhoff for couple names; Courier Prime for specimen
  labels, dates, buttons and navigation; Spectral for italic headings and body.
- Palette: Linen `#F2EBDD`, Lumut `#4E5B3A`, Clay `#B5653E` (small text uses
  `--tb-clay-ink` `#9A4F2E`), Cacao `#4A3426`, Sun `#D9A441`, Bone `#FBF7EE`.
- Composition: asymmetrical editorial spreads, alternating portrait/text
  rhythm, deliberate whitespace, stable image crops, and restrained custom SVG
  botanical silhouettes.
- Memorable interaction: the cover opening and oversized RSVP attendance
  choice. Everything else stays quieter and supports reading.

### Section language

- Cover: photo-free, sculptural botanical forms, one intentional opening motion.
- Hero: the first photography-led spread after the cover.
- Couple: alternating portraits and text; never profile cards.
- Gathering: Clay surround with a Bone reading sheet and flat editorial rows.
- Story: travel-journal rhythm with graceful text-only entries.
- Gallery: one anchor image plus staggered pairs; balance every allowed count.
- RSVP/wishes: flat underline fields, visible labels, 48 px controls, direct
  Indonesian success/error copy, and no dashboard styling.
- Gifts: rule-separated account rows, not repeated cards.
- Closing: deep Moss, restrained typography, intimate and conclusive.

### Avoid

- generic SaaS cards, repeated rounded containers, soft grey shadows, gradients;
- repeated tracked all-caps eyebrow labels or decorative `01/02/03` numbering;
- an animation on every section or generic fade-and-slide entrances;
- admin/shadcn components in the public invitation;
- invented customer copy, photos, dates, accounts, addresses, or links;
- visual changes to Ivory while implementing Terra.

### Required absence and failure behavior

- Missing content uses a composition designed for absence, never fake data.
- Failed images retain their aspect ratio and render an accessible botanical
  fallback; below-hero images lazy-load.
- Remote Supabase images currently remain `unoptimized` because no safe narrow
  allowlist exists; do not broaden configuration without integration evidence.
- Forms retain the newest user edits through pending/error transitions,
  preserve understandable `role="alert"` feedback, and keep Turnstile visible.
- External Maps, Instagram, calendar, and livestream actions render only from
  usable normalized values and use safe external-link behavior.
- All interactive controls require visible keyboard focus and useful accessible
  names. Non-essential motion must honor `prefers-reduced-motion`.

## How agents should validate a design change

For every changed public section:

1. Test actual rendered/mounted behavior and name the regression being caught.
2. Verify disabled, empty, malformed, error, pending, and success states that
   apply to the section.
3. Check long unbroken and natural text without clipping or horizontal scroll.
4. Check 320×568, 390×844, 768×1024, and 1440×900.
5. Check fewer-than-default and package-capacity collections.
6. Check keyboard focus, labels, contrast, reduced motion, and stable media
   dimensions/slow-loading behavior.
7. Compare Ivory before/after whenever shared code changes.
8. Require an independent task review; fix every Critical/Important finding and
   request a scoped re-review before marking the task complete.

## Completed Terra task history

| Task | Outcome | Commit(s) | Verification/review |
| --- | --- | --- | --- |
| 1 | Added the canonical 18-section theme contract, explicit manifests, and preview metadata. | `fbae86ea` | 76/76 tests; independent review clean. |
| 2 | Extracted pure shared theme view-model and calendar builders; moved ICS timestamp creation to the UI boundary. | `3b639f0c`, `2b7cf69e` | 83/83 tests; one Important purity issue fixed and re-reviewed. |
| 3 | Extracted shared cover/audio/focus/analytics, navigation, public-form, pagination, and clipboard behavior; rewired Ivory without visual changes. | `c570bca0` | 91/91 tests; independent review approved. |
| 4 | Added the unregistered Terra foundation, cover, fonts, tokens, navigation, ornaments, focus and reduced-motion behavior. | `7b711fa9` | 100/100 tests; 320/390/768/1440 checks; review clean. |
| 5 | Added Terra hero, quote, couple/parents, story, gallery, closing, image fallbacks, and sparse states. | `361b3760` | 106/106 tests; four viewport checks; no Critical/Important findings. |
| 6 | Added The Gathering: event details, maps, calendar, countdown, dress code, and livestream. Follow-up fixed invalid calendar intervals, WIB countdown semantics, and four-digit day wrapping. | `4c792f21`, `2b2b3212` | 120/120 tests; focused 15/15; UTC checks 5/5; lint/types and four viewports pass; re-review clean. |
| 7 | Added Terra RSVP, wishes, and digital gifts using shared public-form and clipboard behavior. Follow-up fixed pending-request error recovery so newer edits are never overwritten by a stale submission snapshot. | `a94d9139`, `d964bfaa` | 132/132 tests; task gate 60/60; four viewport/interaction checks; Important race fixed and re-review clean. |
| 8 | Registered Terra in application code, added the idempotent local active-theme upsert, verified all package/theme combinations, and documented parity plus safe rollout/rollback. Two test-only follow-ups hardened exact-write, FK-preservation, and comment-bypass contracts. | `5534560b`, `c319d915`, `8d301dfa` | 139/139 tests; task gate 14/14; lint/types/diff/build pass; Important test gap closed after two scoped re-reviews. |
| 9 | Verified responsive, accessibility, performance, and hydrated browser behavior for both themes; isolated Terra feature flags. | `0a6d5cdf`, `16f45366` | 145/145 tests; 24 hydrated theme/viewport/fixture cases plus slow-image and expired-state checks; lint/types/diff/build pass. |
| Final parity fix | Centralized WIB countdown interpretation and valid supplied event intervals; decoupled Ivory calendar availability from countdown while preserving its visual treatment. | `3abb1e3c` | 150/150 tests; cross-theme timezone/calendar regression tests; focused Ivory browser checks at 320 and 1440 px; lint/types/diff/build pass. |

Terra and Midnight are registered in application code and both catalogue rows
were verified active in the production Supabase project on 1 October 2026.
The remote migration ledger predates the repository's renamed baseline and is
not aligned with every local filename. Do not run a bulk `supabase db push` to
repair that drift. Audit and reconcile migration history as a separate task.

## Completed Midnight Atelier task history

| Task | Outcome | Commit | Status |
| --- | --- | --- | --- |
| 1 | Approved and documented the dark cinematic couture direction. | `451f7669` | Complete. |
| 2 | Added tokens, typography, and unregistered theme foundation. | `3fb1338f` | Complete. |
| 3 | Built the Midnight shell, cover, navigation, and motion foundation. | `3ad1a041` | Complete. |
| 4 | Added hero, couple, parents, quote, and closing narrative. | `98334f83` | Complete. |
| 5 | Added programme, events, maps, calendar, countdown, dress code, and livestream. | `c306b6cc` | Complete. |
| 6 | Added couture story and contact-sheet gallery with sparse states. | `7e4ce95a` | Complete. |
| 7 | Added RSVP, wishes, and gift interactions through shared behavior. | `7644883d` | Complete. |
| 8 | Registered the theme, added a safe catalogue migration, expanded parity tests, and updated durable documentation. | `a788711d` | 195/195 tests; lint/types/diff/build pass. |
| 9 | Completed responsive, accessibility, performance, malformed-data, and hydrated browser QA across Midnight, Terra, and Ivory. The discovered Ivory invalid-date crash and unsafe event-link gap were fixed through shared validation boundaries. | `17964b00` | 201/201 tests; 48 hydrated theme/viewport/state cases, 3 slow-image cases, and 1 expired-state case; lint/types/diff/build pass. |

## Remaining rollout notes

- The Task 5 Instagram accessible-name note and Task 8 registry-example note
  were resolved during Task 9. The typed registry and runtime tests now cover
  the then-current three-theme contract; Task 8 now covers the four-theme
  contract including Cobalt Riviera.
- Remote Supabase images intentionally retain existing `unoptimized` delivery
  because `next.config.ts` has no narrow remote allowlist. Stable ratios,
  explicit sizes, lazy loading, and error fallbacks are already implemented.
  Revisit optimization only during integration QA with evidence.

## Cobalt Riviera task history

| Task | Outcome | Commit | Status |
| --- | --- | --- | --- |
| 1 | Approved the sunlit destination editorial direction and defined the guarded task-by-task delivery plan. | `582da847`, current plan commit | Complete. |
| 2 | Added the unregistered 18-section foundation, bundled Familjen Grotesk and Newsreader, scoped palette and accessible primitives, stable media fallback, and behavioral contract tests. | `f1005fb8` | Complete; 206/206 tests, lint, TypeScript, build, and independent review clean. |
| 3 | Added the photo-free horizon cover, shared opening/audio/focus/analytics behavior, mounted-target route navigation, and collision-safe music control. | `0be1400c` | Complete; 214/214 tests, lint, TypeScript, build, and independent review clean. |
| 4 | Added the panoramic hero and typographic missing-media horizon, optional Newsreader quote, offset couple and parent editorial, safe Instagram credits, and the closing field through the shared media fallback chain. | `4ab2550a` | Complete; 219/219 tests, lint, TypeScript, build, diff check, and independent review clean. |
| 5 | Added flat one-to-five-event itinerary rows, safe Maps and calendar actions, a WIB horizon countdown, labelled wardrobe strips, and conditional broadcast rows. | `9bc9593a` | Complete; 229/229 tests, lint, TypeScript, build, diff check, and independent review clean after two Important fixes. |
| 6 | Added the chronological story folio with text-only states and a panoramic-anchor ceramic gallery that preserves ordered media from one through forty images. | `92e74dc4` | Complete; 234/234 tests, lint, TypeScript, build, diff check, and independent review clean. |
| 7 | Added Cobalt RSVP, wishes, and travel-folio gift interactions over the shared action, Turnstile, pagination, and clipboard behavior. Feature-gated guest personalization, explicit attendance checks, truthful pending/error/success states, and 320px-safe controls are covered. | `31e5787f` | Complete; 242/242 tests, focused 16/16, lint, TypeScript, build, diff check, and independent review clean. |
| 8 | Registered Cobalt with approved preview metadata, added an idempotent in-place catalogue upsert, expanded four-theme package/capability parity, and documented safe rollout/rollback. | `f2733a3b` | Complete; focused 56/56 and full 246/246 tests, lint, TypeScript, build, and diff check pass; independent review clean; no push, deploy, or remote migration. |
| 9 | Completed final code and hydrated visual QA, hardened invalid-image fallbacks, and fixed tablet/desktop navigation plus hero collisions across portrait and landscape layouts. | current task commit | Complete; focused quality 7/7 and full 253/253 tests; 320/390/768/1024/1440 browser checks; lint, TypeScript, build, and diff check pass; no push, deploy, or remote migration. |

Next step: wait for user confirmation, then execute the documented Cobalt
Riviera rollout sequence. Do not push, deploy, apply the remote catalogue
migration, or activate production until explicitly requested.

## Cobalt Riviera rollout and rollback

The rollout order is strict:

1. Push the reviewed branch and update its pull request.
2. Deploy application support while the catalogue row is absent or inactive.
3. Verify all four registered slugs and the safe unsupported-theme fallback.
4. Apply only `20261002000001_cobalt_riviera_theme.sql`; do not use a bulk
   `supabase db push` against the drifted remote migration ledger.
5. Verify the exact row with
   `select id, name, slug, category, is_active from public.themes where slug = 'cobalt-riviera';`
   and confirm it is publicly discoverable under the active-theme RLS policy.
6. Confirm authenticated admin selection still flows through
   `listActiveThemes()`, then preview a dedicated Cobalt invitation.
7. Publish only after its content is approved.

Rollback begins with
`update public.themes set is_active = false, updated_at = now() where slug = 'cobalt-riviera';`.
Verify the row is inactive and absent from public/admin active-theme discovery.
Never delete the row or rewrite its ID. Audit and reassign referencing
invitations only with separate authorization, then roll back application code.
No remote step has been performed during Task 8.

## Cobalt Riviera production rollout — 2026-10-02

- Branch `codex/cobalt-riviera-theme` was pushed at reviewed commit `e529748f`.
- Pull request: https://github.com/DanarArrsyd/invitation_digital/pull/3 (delta against `codex/terra-botanica-theme`, because the remote `main` history is unrelated).
- Vercel production deployment `dpl_GX3dFa4CgKdHHgij7iS8VnGn5peR` reached `READY` and owns `https://invitation-digital-delta.vercel.app`.
- Smoke checks returned HTTP 200 for `/`, `/admin/login`, `/sample-1`, `/sample-2`, and `/rayhana-febry`; recent production logs showed info-level requests without runtime errors.
- Supabase project `kcmddkxpwhphyqynghsl`: applied only the Cobalt catalogue migration. The recorded migration is `20261002012904_cobalt_riviera_theme`; row `2344901c-5f17-49bc-8ba8-6e7092ce7c4f` is active and visible through the `anon` role.
- No Cobalt customer invitation was created or published; the theme is catalogue-ready and remains subject to content approval for the first dedicated invitation.
- Note: GitHub's automatic Vercel preview context for PR #3 reported an error before READY, while the explicit production deployment above built and reached READY successfully. Resolve that preview integration status before merging the PR.

## Required execution workflow

Work one task at a time with subagent-driven development:

1. Read the task in the plan, the spec, this checkpoint, and the SDD ledger.
2. Dispatch one fresh implementer in the isolated worktree.
3. Require behavioral TDD: prove RED before production code and GREEN after.
4. Run the task-specific gate, full `npm test`, lint, TypeScript, and relevant
   responsive/browser checks.
5. Commit only that task.
6. Generate a review package and dispatch an independent reviewer.
7. Fix every Critical or Important finding and request scoped re-review.
8. Update the SDD ledger and this checkpoint when the durable state changes.
9. Stop and confirm with the user before starting the next numbered task.

Tests must exercise exported/runtime/render behavior. Source-string grep alone
does not prove a feature works. Do not perform unrelated refactors.

The ignored execution ledger is at:

`/Users/ekadanararrasyid/.codex/worktrees/package-entitlements/VS Code/.superpowers/sdd/2026-09-24-terra-botanica-theme/progress.md`

## UI/UX redesign — 2–3 October 2026

Phased redesign from the UI/UX audit, each phase merged through its own PR:

| Phase | PR | Scope |
| --- | --- | --- |
| Repo cleanup | #4, #5 | Port Cobalt/Midnight history; docs into `docs/`; README; tooling |
| 1 Foundation | #6 | Admin font fix (`--font-sans` self-reference rendered Times); theme fonts via `src/themes/theme-fonts.ts`; admin status tokens; `--ni-*` tokens and AA contrast |
| 2 Admin components | #7 | `FormField`, `FormMessage`, `PageHeader`, `InvitationStatusBadge` (`lib/invitations/status.ts`); confirm dialogs on every delete |
| 3 Admin shell | #8 | One sidebar; `(protected)/(shell)` route group; preview renders full-bleed outside the shell |
| 4 Admin pages | #9 | Bulk guest paste, RSVP per guest, publish readiness checklist (`lib/invitations/readiness.ts`), Indonesian copy |
| 5 Ivory template | #10 | `next/image` for uploads, guest-action nav priority, text hero without photo, justified gallery honouring ratios, lightbox |
| 6 Guest forms | #11 | RSVP native radios, attendance recovery after errors, focus on confirmation, wish counter, copy fallback |
| 7 Polish + parity | this branch | Shared Reveal watcher; dead cover motion removed; lightbox and copy fallback brought to Terra, Midnight and Cobalt |

Shared pieces added for parity: `themes/shared/use-gallery-lightbox.ts`,
`themes/shared/GalleryLightbox.tsx`, `useCopyFeedback().failed` and
`copy(text, fallbackElement)`. `tests/gallery-gift-parity.test.mjs` mounts
every theme's real gallery and gift components.

Open items:

- Per-invitation time zone (WIB/WITA/WIT) shipped in PR #13
  (`lib/invitations/time-zones.ts`, `settings.timeZone`).
- Terra keeps its RSVP pressed-button pair (presentation), Ivory uses
  radios; both submit the same payload through `useRsvpForm`.

Visual QA without touching customer data: never open a live customer
invitation from local dev (each visit writes analytics). Use a throwaway
`src/app/qa-fixture/page.tsx` rendering `ThemeRenderer` with fixture data
and local SVGs in `public/qa/` (both listed in `.git/info/exclude`), then
delete them.

### Theme identity redesign (Oct 2026)

Spec: `docs/superpowers/specs/2026-10-03-theme-identity-redesign-design.md`.
One PR per theme, Ivory → Terra → Midnight → Cobalt; each theme gets its own
plan in `docs/superpowers/plans/` after the previous one merges.

- Ivory "Surat dari Keraton": Great Vibes / Cinzel / Lora; gading-sogan
  palette (`--ni-sogan`, `--ni-bata`, `--ni-hijau`, `--ni-cream-edge`);
  kawung watermark; gunungan gate cover; canting heading rule
  (`CantingRule`); melati after an attending RSVP (`MelatiShower`); wax seal
  on copy (`WaxSeal`). Plan: `docs/superpowers/plans/2026-10-03-ivory-identity.md`.
  `tests/nusantara-ivory-identity.test.mjs` pins contrast, script names,
  gate, rule, melati and seal.
- Deferred Ivory items: see spec §4 Deferred.
- Jost stays installed for Midnight; `cormorant-garamond` removed.
- `tests/font-delivery.test.mjs` fails if two themes map the same family.
- Ivory shipped in PR #14 (merge `07951a4`, production deployed 2026-10-03).
  Owner still to check the live Rayhana & Febri page via admin preview and a
  real phone.
- Terra "Herbarium Cinta": seed-to-bloom cover, scroll vine (`GrowingVine`,
  `themes/shared/use-scroll-progress.ts`), typed labels (`TypedText`,
  `themes/shared/use-in-view-once.ts`), dandelion after a sent wish, taped
  gallery prints. Plan: `docs/superpowers/plans/2026-10-03-terra-identity.md`.
  `@fontsource-variable/fraunces` and `manrope` removed.

- Midnight "Malam di Ballroom": champagne-toast cover (`ChampagneToast`,
  replaces the curtain seam), spotlight chapter headings (`Spotlight` over
  `themes/shared/use-in-view-once.ts`), dance card after an attending RSVP
  (`DanceCard`; name and attendance only — RSVP has no party size), sent
  wish rising with champagne bubbles (`WishBubbles`), picture lights in the
  gallery, Bahasa Indonesia labels. Plan:
  `docs/superpowers/plans/2026-10-04-midnight-identity.md`.
  `@fontsource/ibm-plex-sans-condensed` removed; Jost now belongs to Midnight.
  `tests/midnight-atelier-identity.test.mjs` pins contrast, light, names,
  toast, spotlight, dance card, bubbles, picture lights and labels.

- Cobalt "Surat Cinta dari Mediterania": receding-wave cover
  (`RecedingWaves`, replaces the horizon shutters), swaying chapter dividers
  (`WaveDivider`, paused off screen by a direct observer), morning-to-sunset
  sky with a sinking sun (`RivieraSky` over
  `themes/shared/use-scroll-progress.ts`; only opacity and transform follow
  the scroll), "Diterima" postmark naming the submitted attendance
  (`Postmark`), sent wish sailing away in a bottle (`WishBottle`), Bahasa
  Indonesia labels with a tagged "Saluti" accent. Plan:
  `docs/superpowers/plans/2026-10-05-cobalt-identity.md`. `@fontsource/corinthia`
  added. `tests/cobalt-riviera-identity.test.mjs` pins contrast (including the
  sky ramp), names, waves, dividers, sky, postmark, bottle and labels.

#### Checkpoint — redesign complete (2026-10-04)

- Cobalt merged in PR #18 (merge `d2666b7`) after one review fix: every
  theme's RSVP `role="status"` now names the submitted answer ("Tercatat:
  Hadir." / "Tercatat: Tidak hadir.") because the postmark and dance card are
  aria-hidden (`eb44c12` Cobalt, `51d150f` Ivory/Terra/Midnight).
- All four themes now carry their 2026-10-03 identity spec; the branch is
  reset to `main` `d2666b7`.
- Open: owner to check each theme on a real phone through
  `/demo/<theme-slug>` (the `/sample-N` invitations were removed in PR #19);
  Midnight's chandelier stays deferred. The countdown-timezone test now runs
  its probe with the TAP reporter and asserts exit status plus the probe's
  own `ok` line (fixed 2026-10-11).

#### Checkpoint — Cobalt "Surat Cinta dari Mediterania" (merged, 2026-10-04)

- Previous merges: Midnight PR #16 (`202c787`); Ivory melati fix and
  "Terima kasih" copy PR #17 (`13d9150`). Branch `design/terra-identity-at0kh3`
  reset to `main` `13d9150` for Cobalt.
- Owner decisions: postmark on both "Hadir" and "Tidak Hadir"; sun in the
  left page margin; reduced motion pins the sunset sky; Italian accents only
  "Saluti dalla Costa" / "Saluti" (`lang="it"`), "+" became "&".
- Commits: plan `84ef917`/`a98666b`; fonts `698801e`; palette + senja + harness
  `a3b2f22`; lightbox colours `97910da`; Corinthia names `01cfa27`; receding
  waves `9592043`; wave dividers `b88e84a`; sky `5836d32`; postmark `68d336f`;
  bottle `16d01ce`; Bahasa Indonesia labels `400b7dd`.
- Deviations from the plan, reviewed: the bottle also removes itself after 4s
  if the animation-end event never fires; its wave line fades out; long-wish
  truncation keeps emoji whole; the masthead wraps cleanly at 320px.
- Visual QA (temporary fixture, Chromium 320×640, 360×640, 375×812,
  1280×860): Corinthia names with an italic "&"; Newsreader italic headings,
  body 17px; open button on screen at 360×640 (bottom 616px); cover inert on
  the first tap and the waves recede to the names on sand; sky `--cr-day` 0
  after opening, 0.5 mid-page, 1 at the end; only on-screen dividers sway;
  postmark lettering inside its ring at 320px; 5 nav items with icons, no cut
  labels; no horizontal overflow; no English labels left; reduced motion hides
  the cover at once, pins the sky to sunset and stills the dividers.
- Verification: `npm test` 387/388 (only the known environmental countdown
  timezone failure); lint, typecheck and build clean; no `querySelector`,
  `<img`, radius, gradient, shadow or backdrop-filter in Cobalt source.
- Remaining notes: the names-on-sand moment lasts under a second (check on a
  phone); the bottle's 6rem band stays empty after it leaves; the
  tangerine-ink on citron pair is 4.57:1, the tightest AA pass.

#### Checkpoint — Midnight "Malam di Ballroom" (merged, 2026-10-04)

- All plan tasks done on `design/terra-identity-at0kh3`: fonts `d359e2a`;
  palette + light tokens + identity harness `5033c89`; light-form
  placeholder AA `f118444`; Imperial Script names `200e16a`; champagne toast
  `2cf88f0` + short-phone size `43f50a0`; spotlight headings `311cb07`;
  dance card `647bed0`; wish bubbles `8e77303` + contained rise band
  `bdc51a1`; picture lights `68162ea`; Bahasa Indonesia labels `840919c`.
- Deviations from the plan, all reviewed: data attributes use
  `watching ? (seen ? lit : waiting) : undefined` so on-screen headings and
  galleries never blink; spotlight contrast tested per surface (grey text is
  never inside a lit oxblood area; dim headings ≥3.88:1); the sent-wish rise
  is one ellipsised line in its own clipped band so it never covers the
  heading; the toast shrinks below 700px viewport height.
- Visual QA (temporary fixture, Chromium 320×640, 360×640, 375×812,
  1280×860): Imperial Script names with a Bodoni italic "&", Bodoni italic
  headings, Jost body 17px; open button on screen at 360×640 (bottom 631px);
  cover inert on the first tap, toast clinks, cover gone by ~1.5s; spotlight
  headings wait then light; gallery frames light in order; 5 nav items with
  icons, ≥52px; no horizontal overflow; reduced motion hides the cover at once.
- Verification: `npm test` 368/369 (only the known environmental countdown
  timezone failure); lint, typecheck and build clean; no `querySelector` or
  `<img` in Midnight source.
- Deferred: the gold-line chandelier ornament (owner decision).

- Terra merged in PR #15 (merge `7750e29`); production deploy
  `dpl_2Ee2LkVNKNrUBmw8bBinXoqwKGmo` READY on
  `invitation-digital-delta.vercel.app`; `/admin/login` and `/sample-1`
  (Terra) return 200. Owner still to check on a real phone.
- Branch `design/terra-identity-at0kh3` reset to `main` `7750e29` for the
  Midnight work (the designated branch name is kept).
- Plan: `docs/superpowers/plans/2026-10-04-midnight-identity.md`. Already done
  for Midnight before the plan: art-deco nav icons, calendar in the
  countdown, 5-item mobile nav sizing, 3:4 title-first hero.

#### Checkpoint — Terra "Herbarium Cinta" (merged, 2026-10-04)

- Branch `design/terra-identity-at0kh3` (pushed; continues the earlier
  `design/terra-identity`), based on `main` `07951a4`. All 10 plan tasks
  done; the PR to `main` waits for the owner's explicit "merge" (merging
  deploys production).
- Commits: fonts `4deb1c3`; palette + paper texture + identity harness
  `407aa0c`; script names `fb66ae4`; shared hooks `f8a6198`; seed bloom
  `0ca3f56`; growing vine `38eacac`; typed labels `cf10a0e`; dandelion
  `3bce6de`; taped photos `7ca0328`. Fixes beyond the plan:
  - `8f51e88` `useScrollProgress` recomputes on body resize, so the vine is
    not full-grown after the cover opens.
  - `e4d2827` typed labels use a `"0px"` root margin so one at the page end
    cannot stay clipped.
  - Task 9 adds a reduced-motion override so photos show settled before the
    observer fires.
  - `useInViewOnce` arms (`watching`) only after the observer first reports
    the element off-screen; an element already on screen is `seen` without
    arming and renders as is (no hide-then-reveal flash on restored scroll
    or `#tb-galeri`).
  - Courier now covers Maps, calendar, gift copy, attendance legend and
    choices.
- Verification: `npm test` 311/312 (the one failure is the pre-existing
  environmental countdown timezone test: the nested `node --test` prints TAP,
  not `✔`, when piped on Node 22; its probe passes); lint, typecheck and
  `npm run build` clean.
- Visual QA (temporary fixture, Chromium at 320, 375 and 1280): names
  Herr Von Muellerhoff, labels/actions Courier Prime, headings italic
  Spectral, body Spectral 16px; one tap opens and the cover is inert at
  once, lifts by ~1.7s; vine 0 after opening, ~0.5 mid-page, 1 at the end,
  stays in the left gutter; event labels type out; gallery drops in and
  settles; no horizontal overflow at any width; reduced motion hides the
  cover at once, labels unclipped, no dandelion; dandelion is 20 nodes and
  stays on screen at 320px.
- Owner revisions after the first preview (2026-10-04/05), all on this
  branch and in PR #15:
  - Groom showed "Orang tua": stored role "Groom"; roles now normalized in
    public data and a fixed admin choice (`b8ecf78`, loaders `5c232f2`).
  - Terra text-only couple squeezed to a far-right column; fixed (`b8ecf78`).
  - Calendar moved into the countdown in Terra, Midnight, Cobalt (Ivory
    already did it); themed SVG nav icons in all three.
  - Shared `pickNavItems` (≤5) and the mobile bar/hero rules (`6fd4cb4`)
    applied to all four themes; hero photo 3:4 with the title first on
    mobile.
  - Browser QA at 320/375/1280 for all four themes: no overflow, 5 nav items
    each with an icon, no cut labels, ≥52px items on phones, title before a
    3:4 photo (Ivory's arch frame is 3:4; its image bleeds for parallax),
    calendar only in the countdown, groom reads "Putra dari".
- Remaining notes (not blocking):
  - After the seeds fade the bare dandelion stalk and its 120x130 space
    remain under the thank-you text; on desktop seeds briefly cross the
    wishes column.
  - Terra test harnesses still mock `next/font/google` Fraunces/Manrope
    (harmless, unused).
  - The countdown timezone test should assert on the probe's exit status
    instead of the `✔` glyph (separate fix).
- Workflow: superpowers subagent-driven development (fresh implementer per
  task, review per task). Local SDD scratch (`.superpowers/`) is gitignored.
- Terra-specific constraints learned: Terra source must not contain `<img`
  or `querySelector`; Terra effects are CSS + the shared
  `use-in-view-once` / `use-scroll-progress` hooks, not Motion components;
  server and first client markup must match under reduced motion.
- After Terra merges: write and run the Midnight plan, then Cobalt, from spec
  §6–7 (choices already approved: Midnight = Imperial Script / Bodoni Moda /
  Jost, champagne-toast opener, spotlight headings, dance card RSVP,
  bubbles on wishes, picture lights in gallery; Cobalt = Corinthia /
  Familjen Grotesk / Newsreader, receding-wave opener, wave dividers,
  morning-to-sunset scroll, postmark RSVP, message-in-a-bottle wishes).

## Resolved review notes

- Task 3's deferred cross-theme hook-integration gap is closed. Task 7 mounts
  the real Terra and Ivory RSVP/wish components through the shared hooks and
  verifies action payloads, pagination, state feedback, input recovery, and
  pending-edit concurrency behavior.

## Production rollout — complete

Commit `2b7f7065` was pushed to `codex/terra-botanica-theme` and deployed to
Vercel production on 1 October 2026. Deployment
`dpl_DXPp8K1RntxvJRQBQs7viy8gVL9q` reached `READY` and owns the
`invitation-digital-delta.vercel.app` alias. The root and admin login route
returned HTTP 200, and the reviewed Midnight catalogue upsert returned an
active production row. Authenticated admin selection still requires a manual
signed-in confirmation; do not claim it from the unauthenticated smoke test.
