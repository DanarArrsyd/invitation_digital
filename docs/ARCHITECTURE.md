# ARCHITECTURE.md

## 1. System Overview

The application is a reusable digital invitation platform.

Initial product flow:

```text
Marketing Website
      │
      ├── Template catalogue
      ├── Packages
      └── WhatsApp order CTA
              │
              ▼
         Admin receives order
              │
              ▼
        Admin Dashboard
              │
       Create Invitation
              │
              ▼
       Invitation Engine
              │
       Theme Resolution
              │
              ▼
       Public Invitation
```

Customer self-service is intentionally excluded from MVP.

---

## 2. Main Domains

```text
Authentication
Invitations
Themes
People
Events
Stories
Gallery
Gift Accounts
Guests
RSVP
Wishes
Analytics
Media
Publishing
```

---

## 3. Suggested Project Structure

```text
src/
├── app/
│   ├── (marketing)/
│   │   └── page.tsx
│   │
│   ├── (public)/
│   │   └── [slug]/
│   │       ├── page.tsx
│   │       ├── loading.tsx
│   │       └── not-found.tsx
│   │
│   ├── admin/
│   │   ├── login/
│   │   ├── dashboard/
│   │   ├── invitations/
│   │   │   ├── page.tsx
│   │   │   ├── new/
│   │   │   └── [id]/
│   │   │       ├── page.tsx
│   │   │       ├── people/
│   │   │       ├── events/
│   │   │       ├── content/
│   │   │       ├── gallery/
│   │   │       ├── gifts/
│   │   │       ├── guests/
│   │   │       ├── features/
│   │   │       ├── responses/
│   │   │       └── publish/
│   │   └── themes/
│   │
│   └── api/
│       ├── rsvp/
│       ├── wishes/
│       └── analytics/
│
├── components/
│   ├── admin/
│   ├── marketing/
│   ├── invitation/
│   └── ui/
│
├── themes/
│   ├── registry.ts
│   ├── nusantara-ivory/
│   ├── terra-botanica/
│   ├── midnight-atelier/
│   └── cobalt-riviera/
│
├── features/
│   ├── invitations/
│   ├── guests/
│   ├── rsvp/
│   ├── wishes/
│   └── media/
│
├── lib/
│   ├── supabase/
│   ├── validation/
│   ├── turnstile/
│   ├── security/
│   ├── dates/
│   └── utils/
│
├── server/
│   ├── invitations/
│   ├── publishing/
│   ├── rsvp/
│   ├── wishes/
│   └── analytics/
│
└── types/
    ├── invitation.ts
    ├── theme.ts
    └── database.ts
```

The exact structure may evolve, but preserve domain separation.

---

## 4. Invitation Loading Flow

```text
GET /rayhana-febri
       │
       ▼
Resolve invitation by slug
       │
       ├── not found → 404
       │
       ▼
Check status
       │
       ├── draft → public unavailable
       │
       ▼
Check expiration
       │
       ├── expired → expiration page
       │
       ▼
Fetch public normalized data
       │
       ▼
Resolve guest
       │
       ▼
Resolve theme
       │
       ▼
Render ThemeRenderer
```

---

## 5. Normalized Data Contract

Themes must receive normalized data.

Conceptual TypeScript:

```ts
export interface PublicInvitation {
  id: string
  type: InvitationType
  slug: string
  title: string
  status: "published"
  publishedAt: string
  expiresAt: string | null

  theme: {
    slug: string
    settings: Record<string, unknown>
  }

  people: InvitationPerson[]
  events: InvitationEvent[]
  stories: InvitationStory[]
  gallery: GalleryItem[]
  gifts: GiftAccount[]

  content: {
    openingQuote?: string | null
    openingMessage?: string | null
    closingMessage?: string | null
  }

  features: {
    music: boolean
    countdown: boolean
    maps: boolean
    story: boolean
    gallery: boolean
    livestream: boolean
    rsvp: boolean
    wishes: boolean
    gift: boolean
    guestPersonalization: boolean
  }

  media: {
    musicUrl?: string | null
    coverImageUrl?: string | null
  }
}
```

Themes must not care about raw database table shape.

---

## 5.1. Package Entitlements

Each invitation has a `package_key` (`intimate`, `signature`, or `grand`). The
typed package registry in `src/lib/packages/entitlements.ts` defines feature
availability and content limits. Admin and server mutations use that shared
policy; the public loader resolves saved feature choices against it before
passing normalized data to a theme.

```text
Invitation package_key
        |
Package registry and server policy
        |
Saved invitation feature choices
        |
Effective normalized features
        |
Theme renderer
```

Effective feature = saved choice AND package entitlement. The public normalized
invitation and its `theme.settings.features` both contain effective values, so
stale saved switches cannot enable unavailable sections. Package logic never
lives in themes: themes receive the normalized data and do not import package
definitions or display package upgrade messages.

The registry currently limits events to 2/3/5 and gallery images to 8/20/40
for Intimate/Signature/Grand. Server actions preflight additions; database
triggers serialize event and gallery inserts with package changes on the
invitation row. A package update validates all current capacity and enabled
feature conflicts in that same transaction. Settings writes are checked
against the current package, and public wish inserts recheck the saved toggle
under the same lock. Editing and deletion remain possible at a limit. Intimate
keeps previously saved Instagram and Dress Code content but locks new edits.
The SQL guard mirrors the typed registry and must change with any package
matrix revision. Gallery upload preflight still operates per batch, so two
simultaneous batches may partially complete; there is no batch reservation.
Future capabilities in the registry do not imply their product features are
implemented.

---

## 5.2. Orders and Customer Portal

Server flags in `src/lib/marketing/single-offer.ts` gate this domain, and each
flag needs the previous one: `TEMURAYA_SINGLE_OFFER`, `TEMURAYA_CHECKOUT`,
`TEMURAYA_PORTAL`.

```text
/template/[themeSlug]/pesan   order with price and bank-account snapshot
→ /admin/orders               admin verifies the transfer
→ create draft                one order owns one invitation
→ admin edits and publishes
→ admin approves access       customer signs in at /portal/pelanggan with OTP
→ customer                    guests, CSV, WhatsApp distribution, RSVP, stats
```

Payments are manual bank transfers; there is no gateway. State changes go
through Postgres functions that check the admin role or the order's owner.
Runbooks: `docs/operations/checkout.md` and
`docs/operations/customer-portal.md`.

---

## 6. Theme Registry

Use a registry rather than conditional logic scattered around routes.

`src/themes/registry.ts` registers the active public theme components, including
Nusantara Ivory, Terra Botanica, Midnight Atelier, Cobalt Riviera, Kelir
Kencana, Rona Cetak, and Janji Kota. Each definition has preview metadata
and an explicit manifest covering every key in the typed 18-section contract
(`src/themes/section-contract.ts`). Every public feature or layout added to one
registered template must be represented in all registered templates in the
same change. Themes may group or order sections differently, but cannot omit
an enabled capability. Sponsorship is only a reserved package entitlement,
not a public section yet.

`ThemeRenderer` resolves the normalized invitation's theme slug to its
component. Package entitlement checks, invitation loading, publication and
expiration checks, and guest resolution happen upstream. Shared hooks and
helpers own interactive behavior (cover, audio, navigation, calendar, forms,
and clipboard); each theme owns its markup and visual composition. Themes do
not query Supabase or make package decisions.

The admin theme selector reads active rows through `listActiveThemes()`, not
the component registry. The registry and database row must therefore agree on
the slug. Deploy registry support before applying the matching theme catalogue
migration; only then should an active row make that theme selectable. Each
migration upserts by the unique `themes.slug` without changing an existing
theme ID or invitation reference.

For Cobalt Riviera rollout, first deploy and verify application support for all
four registered slugs while the catalogue row is still absent or inactive.
Then apply only `20261002000001_cobalt_riviera_theme.sql`. Verify the exact
active row through the public/RLS catalogue, confirm authenticated admin
selection still comes from `listActiveThemes()`, preview a dedicated Cobalt
invitation, and publish it only after its content is approved. The migration is
an idempotent slug upsert: it does not replace an existing theme ID or mutate
invitation references.

Rollback begins by setting only the `cobalt-riviera` catalogue row inactive.
Do not delete it. Audit and reassign invitations that reference it only under
separate authorization; after the row is inactive, roll back application code.
There is no destructive down migration.

The current registry has explicit definitions for all seven themes. Each includes its
component, wedding category, preview metadata, and complete 18-section
manifest; see `src/themes/registry.ts` for the typed implementation.

Theme renderer:

```tsx
const themeDefinition = themeRegistry[invitation.theme.slug]

if (!themeDefinition) {
  return <UnsupportedTheme />
}

const Theme = themeDefinition.component

return <Theme invitation={invitation} guest={guest} />
```

---

## 7. Theme Rules

A theme may:

- define visual hierarchy;
- define typography;
- define decoration;
- define transitions;
- choose layout of normalized content.

A theme may not:

- query Supabase;
- access service-role keys;
- create RSVP records directly;
- create wishes directly;
- know admin internals;
- hardcode customer content.

---

## 8. Guest Personalization

Preferred production pattern:

```text
/rayhana-febri?guest=<token>
```

Flow:

```text
token
↓
server resolves guest record
↓
display_name
↓
render "Kepada Yth."
```

For MVP development, `?to=` may be supported temporarily, but token-based links should be preferred for managed guest lists.

Benefits:

- cleaner URLs;
- guest names are not manually encoded;
- links can be tracked later;
- display names remain editable.

---

## 9. Public Writes

### RSVP

```text
Browser Form
↓
Client Validation
↓
Turnstile
↓
Server Route / Server Action
↓
Zod Validation
↓
Supabase Insert
↓
Success State
```

Values:

```text
attending
not_attending
```

Do not add guest count in MVP.

### Wishes

```text
Browser Form
↓
Validation
↓
Turnstile
↓
Sanitize
↓
Insert wish with is_visible = true
↓
Render in public wishes list
```

Admin can:

- hide;
- unhide;
- delete.

---

## 10. Publishing

Invitation statuses:

```text
draft
published
expired
archived
```

Recommended behavior:

### Draft

- editable;
- previewable by admin;
- not publicly accessible.

### Published

- public URL active;
- `published_at` stored;
- `expires_at` generated if missing.

For pilot:

```text
expires_at = published_at + 3 months
```

The publish page warns the admin when this falls before the end of the last
event day (`src/lib/invitations/expiry.ts`). It does not block publishing.

Published invitations send `noindex`: guests open them from a shared link.

### Expired

- public invitation content no longer displayed;
- route may show a branded expiration state.

### Archived

- admin-only historical record.

A scheduled background job is not required for MVP if expiration can be determined at request time.

Expiration never deletes data. An admin may delete a non-demo invitation only
after pulling it from public access and confirming its slug. The guarded
database function deletes the invitation and queues Storage cleanup atomically;
the server removes all files under `invitations/<id>/`. A failed cleanup stays
visible in admin for retry. See `docs/operations/data-lifecycle.md`.

Example:

```ts
const expired =
  invitation.expiresAt &&
  new Date(invitation.expiresAt) < new Date()
```

Status may later be synchronized.

---

## 11. Storage Architecture

Suggested buckets:

```text
invitation-media
```

Object layout:

```text
invitations/
└── <invitation-id>/
    ├── people/
    ├── gallery/
    ├── cover/
    └── music/
```

Example:

```text
invitations/uuid/gallery/01.webp
```

Store object paths in database rather than unnecessary duplicated public URLs when practical.

---

## 12. Caching

Mostly-static content:

- invitation data;
- people;
- event details;
- stories;
- theme;
- gallery metadata;
- gifts.

Dynamic content:

- RSVP;
- wishes;
- analytics.

Do not force all invitation rendering to be fully dynamic solely because wishes exist.

Separate dynamic fetching/mutations where practical.

---

## 13. Admin Flow

```text
Login
↓
Dashboard
↓
Invitations
↓
Create Invitation
↓
General
↓
People
↓
Events
↓
Content
↓
Gallery
↓
Gifts
↓
Guests
↓
Theme / Features
↓
Preview
↓
Publish
```

Inside invitation edit header:

```text
Invitation Name · event date
Status  [Pratinjau] [Terbitkan]
Ringkasan | Umum | Mempelai | Acara | ... | Terbit
```

`/admin/invitations/[id]` opens on `overview` ("Ringkasan"), which monitors
RSVPs, wishes, visits and readiness.

---

## 14. Admin Navigation

Sidebar:

```text
Dashboard
Undangan
Pesanan   (only while checkout is enabled)
Situs: Katalog, Paket (hidden with the single offer), Kontak
```

RSVP, wishes, guests, and analytics live in tabs under each invitation.

Avoid a crowded global sidebar.

---

## 15. Security Boundary

Browser may access:

- public invitation data intended for public view;
- authenticated admin data according to RLS;
- public forms through protected endpoints.

Browser must never receive:

- Supabase service role key;
- unrestricted admin queries;
- private configuration secrets.

---

## 16. Future Extension Path

The architecture must permit:

```text
Invitation
├── wedding
├── birthday
├── engagement
├── aqiqah
├── graduation
└── corporate
```

New event types should extend domain behavior without requiring a rewrite of the invitation core.

Likewise:

```text
themes/
├── nusantara-ivory
├── maison
├── botanical
├── modern-classic
└── noir
```

A new theme should ideally require:

1. theme registration;
2. theme components;
3. optional theme-specific settings.

It must not require database duplication. The complete per-template
checklist (catalogue row, demo content, share banner, nav tiers, QA) lives in
`docs/DESIGN.md` §28.
