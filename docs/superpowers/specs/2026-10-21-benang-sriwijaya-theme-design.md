# Benang Sriwijaya — theme #008

Date: 2026-10-21. Wedding-first, with the same six event types and public capabilities as every registered theme.

## Direction

An invitation inspired by Palembang songket's woven structure. The page follows a single vertical thread. Blocks of text and photographs alternate across it; on phones the line remains at the left while the content keeps a generous reading width. The motif is a rhythm of short crossing strokes, never a pasted textile image or an invented ceremonial symbol.

The visual hierarchy is names → date → guest greeting/action on the cover, then couple → events → responses in the page. Photography is large and rectangular. Gold appears only as a fine thread, small rule, or active state. Surfaces are ivory and deep mangosteen, with warm ink for long text. This must not resemble Kelir Kencana's dark theatrical stage or Midnight Atelier's ballroom.

## Tokens and typography

- Ground `#F6F0E6`, reading paper `#FFFBF5`, ink `#30251F`, mangosteen `#512735`, thread `#A97C42`, muted `#725F57`.
- Cormorant Garamond for names and editorial headings; Manrope for body and controls; Tenor Sans for small inscriptions.
- Body text at least 16px. Small labels do not carry essential information alone.

## Storyboard (revised 26 December 2026: "selembar kain")

The first version shared its section layouts with Rona Cetak and Janji Kota.
The owner approved a new composition: the page is one length of cloth. Palette,
type and data contract stay the same. Lozenges, triangles and stitches are
abstract geometry; the theme claims no cultural symbol.

1. Cover: a pointed ivory sheet on woven ground. Opening parts the cloth from the centre.
2. Page: a woven border runs down both edges, every chapter is centred, and a row of triangles closes each one.
3. Hero: names first, then a 3:4 portrait under a pointed top.
4. People: two square portraits interlock as lozenges with the names side by side below. One person, three or more, or a missing photo stands one by one.
5. Quote on mangosteen, after the people.
6. Events: weekday and month flank a large day, then title, time and place.
7. Countdown and dress code as rows of lozenges.
8. Story: photo and text swap sides, and a thread crosses between memories.
9. Gallery: rows of one, two, three and two photos at their own ratios.
10. RSVP on a pointed sheet; wishes and accounts centred.
11. Closing mirrors the hero.

Use the normalized invitation view model and shared copy deck, nav tiers, forms, media optimization, music/cover hook and lightbox. Empty optional sections vanish. All 18 capabilities remain available. Support 320px, 390px, tablet, desktop, long names and venues, reduced motion and expired invitations. No database queries inside the theme.

## Release boundary

Ship code, fonts, catalogue migration, an isolated fictional demo migration, developer seed, OG share style and three catalogue screenshots together. Apply theme and demo migrations only after the code is deployed. The new row can be hidden with `is_active=false, is_listed=false` without deleting invitations. No automatic production migration or merge in this task.

## Ivory refresh

Keep Nusantara Ivory's route, data and features. Recompose only the cover as a letter: a fine paper frame, sender/recipient typography and a discreet seal. De-emphasize its large gunungan outline so it reads separately from Kelir Kencana. Refresh its three screenshots after visual QA.

## Demo photography

**2026-11-27: both covers reverted to "Sample 1" placeholders** so all eight
templates look alike in the catalogue until every template gets a portrait
set. The portraits below remain in git history at `4117d89` and can be
restored, or used as the reference style for the other six templates.

Both cover portraits depict fictional couples. The generated source images were resized to 900 × 1200 JPEGs at `public/demo/benang-sriwijaya/cover.jpg` and `public/demo/nusantara-ivory/cover.jpg`; no customer photograph was replaced.

- Benang prompt: “Create one photorealistic editorial portrait photograph for a fictional Indonesian wedding invitation demo. A young adult Indonesian couple (one woman, one man), elegant contemporary formalwear with subtle Palembang songket textile details in deep mangosteen and warm ivory, standing together in a refined heritage interior with warm natural side light. Calm intimate mood, candid rather than posed, beautiful authentic skin texture, premium magazine photography, vertical 3:4 framing, both faces clearly visible with ample negative space around them. No text, no logos, no ceremonial regalia, no stereotyped props, no AI-looking smooth skin. This is a fictional demo image, not a real client.”
- Ivory prompt: “Photorealistic premium editorial portrait for a fictional Indonesian wedding invitation demo, Nusantara Ivory. One young adult Indonesian couple, bride in ivory kebaya and groom in elegant cream formalwear, standing together on a light-filled heritage veranda. Warm morning light, subtle jasmine, gentle candid expression, refined and believable, natural skin and fabric texture. Vertical 3:4 composition with both faces clearly visible and ample negative space. No text, logo, heavy gold decoration, ceremonial regalia, or AI-smooth skin.”
