# CLAUDE.md

## Active Implementation Checkpoint

Run `git fetch` and compare with `origin/main` before trusting this section.
The latest checkpoint and full history live in
[`docs/PROJECT_MEMORY.md`](docs/PROJECT_MEMORY.md); operations runbooks are in
[`docs/operations/`](docs/operations/). If `docs/HANDOFF.md` exists in the
local checkout, continue from its "Next step".

State on 2026-12-26 (application code on `main` and production: `146ff69`,
PR #66):

- **Storefront:** one offer, Rp150.000 one-time (`TEMURAYA_SINGLE_OFFER=1`).
  Customers ask through WhatsApp. The landing opens with the brand and phone
  previews, then one draggable row of every design with an event filter.
- **Order terms:** 3 working days from complete data, up to 2 revisions, 50%
  down payment. They live in `src/lib/marketing/service-terms.ts`. Checkout
  still charges the full price, so align the two before opening it.
- **Admin:** full-width workspace. The dashboard lists work by nearest
  deadline, and every invitation opens on "Ringkasan" with attendance, RSVPs,
  visits and readiness. Layout rules are in `docs/DESIGN.md` §27a.
- **Checkout and customer portal:** built and tested on staging, closed in
  production (both return 404). Do not set `TEMURAYA_CHECKOUT` or
  `TEMURAYA_PORTAL` in production without the owner's approval.
- **Walkthrough:** `/simulasi` shows the order journey with fixed sample data.
  It is `noindex`, writes nothing and is not linked from the public site.
- **Themes:** 8 registered, each with a catalogue row and demo. Rona Cetak,
  Janji Kota and Benang Sriwijaya got their own layouts in December 2026.
  Terra Botanica still uses the older shared section skeleton.
- **Database:** migrations in this folder and the production ledger have
  different version numbers. Never push the whole folder to production; see
  the checkpoint in `docs/PROJECT_MEMORY.md`.

Merges to `main` deploy production: ask the user before merging any PR. This
GitHub repository is public, so keep customer data, internal drafts and
security findings out of commits.

Before building any new template, follow `docs/DESIGN.md` §28 (New Template
Checklist): nav tiers per package, images through `isOptimizableImage`,
Turnstile inside forms, catalogue row, demo content and screenshots, share
banner style, and the QA matrix.

## Project Overview

This repository contains a reusable digital invitation platform.

Brand name: **Temuraya** ("temu raya", a big gathering worth celebrating),
decided 2026-10-05. It covers every event type (weddings, birthdays,
aqiqah, graduations, reunions, corporate events), so never brand it as
wedding-only. Target domains: `temuraya.com` and `temuraya.id`. Both were
already registered on 2026-12-25; confirm who owns them before using either.
Trademark check at PDKI is still pending. The admin UI (login, sidebar,
metadata) already uses "Temuraya" with the gapura mark
(`src/components/brand/temuraya-mark.tsx`, a double arch framing a T).
Shared links render banners from `src/lib/og/`; when adding a theme, add its
banner colours to `src/lib/og/share-styles.ts`.

The public marketing site (landing `/`, `/template`, `/template/[themeSlug]`,
`/demo/[themeSlug]`) shares the forest/paper brand tokens (`--tr-*` in
`globals.css`) and is managed from admin "Situs Temuraya". It is a catalogue
with WhatsApp ordering. Transfer checkout (`/template/[themeSlug]/pesan`) and
the customer portal (`/portal/pelanggan`) sit behind server flags. Admins still
edit and publish every invitation; customers manage guests, distribution and
RSVP only. See
`docs/superpowers/specs/2026-12-26-landing-chooser-design.md` for the current
landing and `2026-10-05-temuraya-landing-design.md` in the same folder for the
original catalogue.

No customer invitation is live yet. The earlier "Rayhana & Febri" invitation
and `sample-1..3` were demo data only and were removed from the database on
2026-10-04; do not treat them as a real customer or recreate them. The
database keeps only the theme catalogue and the admin account.

Reference theme: `nusantara-ivory` (modern Nusantara editorial, subtle,
premium, ivory/cream). Default invitation lifetime: 3 months after publish.

The product must **not** be architected as a one-off wedding website. The core entity is `invitation`, not `wedding`, because the platform is expected to support other event types later such as birthdays, engagements, aqiqah, graduations, and corporate events.

---

## Primary Goal

Build an MVP that can launch the first real customer invitation while remaining reusable for future customers and themes.

The MVP must allow the admin to:

1. Log in.
2. Create and edit an invitation.
3. Select a theme.
4. Enter couple/people data.
5. Enter event information.
6. Upload photos.
7. Configure optional sections.
8. Add wedding gift bank accounts.
9. Manage guest names.
10. Preview the invitation.
11. Publish it.
12. Monitor RSVP and wishes.
13. Hide or delete inappropriate wishes.
14. Let the invitation expire automatically.

---

## Mandatory Technology Stack

Use:

- Next.js 16.x
- App Router
- TypeScript
- Tailwind CSS 4.x
- shadcn/ui for admin interface only
- Custom invitation components for public themes
- Motion for restrained animation
- Supabase PostgreSQL
- Supabase Auth
- Supabase Storage
- Zod for validation
- Cloudflare Turnstile for public write forms
- Vercel for deployment

Do not replace the stack unless explicitly instructed.

---

## Architecture Principles

### 1. General-purpose invitation architecture

Correct:

```text
Invitation
├── type: wedding
├── theme: nusantara-ivory
├── content
├── events
├── people
├── guests
├── rsvps
└── wishes
```

Incorrect:

```text
WeddingWebsite
BrideTable
GroomTable
WeddingOnlyService
```

Do not create wedding-specific architecture at the platform core.

### 2. Themes are presentation layers

A theme:

- receives normalized invitation data;
- renders that data;
- may define visual defaults;
- must not directly query Supabase;
- must not implement its own database logic;
- must not contain customer-specific hardcoded data.

Example:

```tsx
<NusantaraIvory invitation={invitation} />
```

### 3. Admin and invitation UI are separate design systems

Admin:

- clean;
- compact;
- functional;
- neutral;
- reusable;
- shadcn/ui allowed.

Public invitation:

- custom art direction;
- emotionally driven;
- premium;
- mobile-first;
- no generic SaaS cards;
- no visual resemblance to admin dashboard.

### 4. Do not overengineer

Do not introduce:

- microservices;
- Kubernetes;
- Docker orchestration;
- Redis unless a concrete requirement appears;
- queues unless a concrete requirement appears;
- event sourcing;
- separate backend services without necessity;
- complex state management when local/server state is sufficient.

---

## Coding Rules

### TypeScript

- Strict TypeScript.
- Avoid `any`.
- Define explicit domain types.
- Prefer discriminated unions for invitation types when necessary.
- Validate server inputs with Zod.

### Naming

Use:

```text
invitation
invitationId
themeSlug
eventType
isVisible
publishedAt
expiresAt
```

Avoid unclear abbreviations.

### Components

Prefer small components with clear responsibilities.

Do not build giant files containing the entire invitation.

Example:

```text
themes/nusantara-ivory/
├── NusantaraIvory.tsx
├── CoverSection.tsx
├── CoupleSection.tsx
├── EventSection.tsx
├── StorySection.tsx
├── GallerySection.tsx
├── RsvpSection.tsx
├── WishesSection.tsx
├── GiftSection.tsx
└── ClosingSection.tsx
```

### Server/client components

Default to Server Components.

Use Client Components only when needed for:

- audio playback;
- opening interaction;
- animation requiring browser APIs;
- RSVP forms;
- wishes forms;
- copy-to-clipboard;
- interactive admin controls.

Do not mark entire route trees with `"use client"` unnecessarily.

---

## Public Invitation Rules

The public route should be conceptually:

```text
/[slug]
```

If project routing needs a namespace, `/invitation/[slug]` is acceptable, but prefer a clean public URL if possible.

Public invitation behavior:

1. Resolve invitation by slug.
2. Validate status.
3. Validate expiration.
4. Fetch normalized public data.
5. Resolve guest personalization.
6. Resolve selected theme.
7. Render theme.
8. Keep dynamic form submissions isolated.

### Opening interaction

The invitation must open with an elegant cover.

For `nusantara-ivory`:

- ivory background;
- no full-screen photo on initial cover;
- wedding title;
- the couple names from invitation data;
- date;
- personalized guest name when available;
- "Buka Undangan" button.

After user interaction:

- reveal invitation;
- start music when enabled;
- maintain a visible play/pause control.

Do not force audio before user interaction.

---

## Feature Toggles

Optional sections must not be removed from code for each customer.

Use settings such as:

```ts
sections: {
  quote: true,
  couple: true,
  events: true,
  countdown: true,
  maps: true,
  story: true,
  gallery: true,
  livestream: false,
  rsvp: true,
  wishes: true,
  gift: true
}
```

The theme must respect these settings.

---

## Default Wedding Invitation Requirements

Baseline for a wedding invitation (customer data comes from the admin UI):

```text
Gallery: 8 photos initially
Gift: Bank account
RSVP: Hadir / Tidak Hadir
Wishes: Visible immediately after successful submission
Livestream: Supported but OFF by default
Music: Supported; final track TBD
Love Story: Supported; content TBD
Guest personalization: Enabled
Expiration: 3 months after publish
Parents: Displayed
```

Unknown data must remain editable and must not be invented.

---

## Security

Mandatory:

- Supabase RLS for protected data.
- Never expose service-role key to browser.
- Public submissions validated server-side.
- Public RSVP/wishes protected with Turnstile.
- Sanitize user-generated wishes before rendering.
- Rate-limit public write operations if needed.
- Validate uploaded file type and size.
- Admin operations require authenticated user.

Never trust client-side validation alone.

---

## Performance

Public invitation is mobile-first.

Priorities:

1. fast first render;
2. optimized images;
3. lazy-load below-the-fold media;
4. avoid excessive JS;
5. avoid animation libraries for trivial effects;
6. cache mostly-static invitation content;
7. keep RSVP/wishes dynamic.

Target behavior on average mobile connections must remain smooth.

---

## Design Guardrails

Do not use:

- purple-blue AI gradients;
- neon glows;
- excessive glassmorphism;
- generic floating blobs;
- cyberpunk visual language;
- dashboard-like cards on public invitation;
- excessive rounded cards;
- motion on every element.

The Nusantara theme must use cultural references subtly.

Do not paste random batik PNG decorations and call the theme "Nusantara".

---

## Definition of Done for MVP

The MVP is done when:

- admin can authenticate;
- a wedding invitation can be created from database content;
- Nusantara Ivory renders through theme engine;
- opening cover works;
- music starts after user interaction;
- guest personalization works;
- event data renders;
- parents render;
- countdown works;
- maps link works;
- gallery supports at least 8 images;
- love story can be toggled;
- livestream can be toggled and defaults OFF;
- RSVP works;
- wishes work;
- admin can hide/delete wishes;
- bank gift account renders;
- preview works;
- publish status works;
- expiration works;
- public page is responsive;
- no customer-specific content is hardcoded inside theme components.

---

## Agent Behavior

Before implementing a feature:

1. Read relevant documentation files.
2. Preserve the architecture described here.
3. Prefer the simplest maintainable implementation.
4. Do not silently change product scope.
5. Do not introduce dependencies merely for convenience.
6. Keep visual output aligned with `docs/DESIGN.md`.
7. Keep database changes aligned with `docs/DATABASE.md`.
8. Keep roadmap boundaries aligned with `docs/ROADMAP.md`.

When requirements conflict, priority is:

```text
CLAUDE.md
→ docs/ARCHITECTURE.md
→ docs/DATABASE.md
→ docs/DESIGN.md
→ docs/ROADMAP.md
```
