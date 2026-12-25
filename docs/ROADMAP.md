# ROADMAP.md

## Product Direction

Build a reusable digital invitation platform.

Initial commercial focus:

```text
Wedding invitations
```

Future expansion:

```text
Birthday
Engagement
Aqiqah
Graduation
Corporate Events
Other personal events
```

The product initially operates as a managed service:

```text
Customer sees website
↓
Customer selects package/template
↓
Customer contacts admin via WhatsApp
↓
Admin creates invitation
↓
Customer receives preview
↓
Admin revises
↓
Admin publishes
```

Customer self-service is not part of MVP.

---

# Phase 0 — Foundation

Status: Definition complete.

Deliverables:

- product positioning;
- architecture;
- database model;
- theme architecture;
- admin flow;
- design direction;
- documentation.

Pilot:

```text
Rayhana & Febri
20 October 2026
Puri Nirwaran Residence
Theme: Nusantara Ivory
```

---

# Phase 1 — Technical Foundation

## 1. Project Setup

- Next.js 16.x
- TypeScript
- Tailwind CSS 4.x
- shadcn/ui
- Motion
- Supabase
- environment configuration
- lint/typecheck
- base folder structure

Acceptance:

- application runs locally;
- environment variables documented;
- Supabase clients separated correctly;
- no service-role secret exposed.

---

## 2. Authentication

Implement admin authentication.

MVP:

- login;
- logout;
- protected admin routes.

Acceptance:

- unauthenticated visitor cannot access admin;
- authenticated admin can access dashboard.

---

## 3. Database & Migrations

Implement schema from `DATABASE.md`.

Acceptance:

- migrations reproducible;
- foreign keys correct;
- indexes added;
- RLS enabled;
- pilot seed can be inserted.

---

# Phase 2 — Invitation Admin MVP

## Package Entitlements Foundation

Status: Live in production (code on `main` since the September rollout; package
nav tiers verified on 2026-10-11). The remote application of
`20260923000001_atomic_event_capacity.sql` and
`20260923000002_package_integrity.sql` has not been re-verified since; confirm
in the Supabase migration history before relying on the downgrade trigger.
This is managed-service infrastructure, not customer self-service.

- Invitations persist an Intimate, Signature, or Grand package key. The
  migration preserves existing invitations as Grand and defaults future
  database rows to Intimate; the admin requires explicit package selection.
- One typed registry defines package limits and available features. Admin
  creation and editing, server mutations, and public normalization use it.
- Event and gallery limits, locked feature controls, safe downgrade conflicts,
  and public feature filtering are implemented. Existing content is preserved
  when an incompatible downgrade is rejected.
- Sponsorship, video gallery, advanced RSVP, analytics dashboards, and style
  presets are entitlement placeholders; their product features are future work.

Transfer checkout and the customer portal were added later (November 2026,
PR #52) behind server flags. A payment gateway and package activation remain
in future phases below.

---

## 1. Invitation List

Features:

- list;
- status;
- event date;
- theme;
- edit;
- preview.

Acceptance:

- Rayhana & Febri appears as a draft invitation.

---

## 2. Create/Edit Invitation

Sections:

```text
General
People
Events
Content
Gallery
Gifts
Guests
Features
Publish
```

Acceptance:

- admin can save incomplete draft;
- missing future data does not block draft save.

---

## 3. Media Upload

Features:

- people photo;
- gallery;
- music;
- optional cover.

Acceptance:

- images upload to structured Supabase Storage path;
- invalid files rejected;
- 8 pilot gallery photos supported.

---

# Phase 3 — Theme Engine

## 1. Theme Registry

Implement:

```text
themeRegistry
ThemeRenderer
```

Acceptance:

- invitation chooses theme by slug;
- missing theme fails gracefully.

Current state:

- `nusantara-ivory`, `terra-botanica`, `midnight-atelier`, and
  `cobalt-riviera` are registered in application code;
- every theme has preview metadata and an explicit 18-capability manifest;
- the admin catalogue remains sourced from active database rows through
  `listActiveThemes()`;
- Midnight Atelier application registration is complete and its reviewed
  idempotent catalogue upsert is active in production;
- final responsive, accessibility, performance, and hydrated browser QA for
  Midnight Atelier is complete across all three registered themes. Production
  deployment and catalogue activation were verified on 1 October 2026.
- Cobalt Riviera registry support, its idempotent local catalogue upsert, and
  four-theme package/capability parity are complete locally. The migration has
  not been applied remotely and the theme is not yet activated in production.

---

## 2. Nusantara Ivory

Implement:

- ivory opening cover;
- personalized greeting;
- couple;
- parents;
- events;
- countdown;
- maps;
- story;
- gallery;
- livestream conditional section;
- RSVP;
- wishes;
- gift;
- closing;
- music controls.

Acceptance:

- all feature toggles work;
- no customer data hardcoded;
- polished at mobile width.

## 3. Theme Collection

- Nusantara Ivory: bright refined editorial foundation.
- Terra Botanica: warm organic Editorial Garden direction.
- Midnight Atelier: dark cinematic couture direction.
- Cobalt Riviera: sunlit destination editorial direction.

All themes share the same normalized data and package capability contract.
Visual composition may differ, but enabled public capabilities may not.

---

# Phase 4 — Public Interaction

## 1. Guest Personalization

Implement token-based guest resolution.

Acceptance:

```text
/rayhana-febri?guest=<token>
```

shows correct display name.

---

## 2. RSVP

Implement:

```text
Hadir
Tidak Hadir
```

Requirements:

- Zod validation;
- Turnstile;
- controlled DB mutation;
- success/error UI.

Acceptance:

- valid RSVP stored;
- bot verification required;
- admin can view responses.

---

## 3. Wishes

Requirements:

- guest/name;
- message;
- visible immediately;
- Turnstile;
- admin moderation.

Acceptance:

- public wish appears after submission;
- admin can hide/delete;
- hidden wish disappears publicly.

---

# Phase 5 — Publishing

Implement:

- preview;
- draft;
- publish;
- expiration.

Pilot:

```text
expires_at = published_at + 3 months
```

Acceptance:

- draft unavailable publicly;
- published invitation works;
- expired invitation shows expiration state.

---

# Phase 6 — Basic Analytics

Track only useful MVP events:

```text
invitation_open
cover_opened
rsvp_submitted
wish_submitted
```

Admin metrics:

```text
Total Opens
RSVP Count
Attending
Not Attending
Wishes
```

Do not add advanced dashboards yet.

---

# Phase 7 — Marketing Website

After pilot works, build public business site.

Sections:

```text
Hero
Template Preview
Packages
Features
How It Works
FAQ
Testimonials
WhatsApp CTA
```

Goal:

- customer chooses package;
- customer chooses template;
- customer contacts admin via WhatsApp.

---

# Phase 8 — Template Expansion

Initial commercial collection target:

```text
01 Nusantara Ivory
02 Maison / Ivory Minimal
03 Botanical
04 Modern Classic
05 Noir / Dark Editorial
```

Rule:

Fewer excellent themes are preferred over many mediocre themes.

---

# Phase 9 — Commercial Hardening

Before meaningful paid volume:

- review Vercel plan;
- review Supabase plan;
- backup strategy;
- abuse monitoring;
- storage limits;
- analytics retention;
- error monitoring;
- privacy policy;
- terms;
- data handling procedures.

---

# Future Phase — Customer Self Service

Built in November 2026, closed in production until the paid pilot is approved:

- customer accounts (email OTP);
- customer analytics;
- guest manager with CSV import and export;
- WhatsApp message generator and manual distribution status.

Possible future features:

- customer editor;
- payment gateway;
- package activation;
- automatic publishing;
- QR invitations;
- custom domain add-on;
- template marketplace.

Only start this phase after the managed-service workflow proves demand.

---

# Non-Goals for MVP

Explicitly exclude:

- customer login;
- drag-and-drop builder;
- page-builder architecture;
- Stripe/Midtrans integration;
- subscription engine;
- custom domains;
- multi-language builder;
- seating chart;
- guest meal preferences;
- team organizations;
- designer marketplace;
- AI template generator;
- complex analytics.

---

# Pilot Success Criteria

Rayhana & Febri is considered a successful pilot when:

1. Invitation can be fully managed from admin.
2. Public invitation is visually polished.
3. Mobile loading is acceptable.
4. Guest personalization works.
5. Music behavior works.
6. Event information can be updated without code edits.
7. Gallery works.
8. Love story can be added later.
9. RSVP works.
10. Wishes work.
11. Gift account works.
12. Livestream can be enabled without code change.
13. Expiration works.
14. The same theme can be reused for a second customer by changing database content only.

The final criterion is critical. If a second customer requires copying and rewriting the entire theme, the architecture has failed.
