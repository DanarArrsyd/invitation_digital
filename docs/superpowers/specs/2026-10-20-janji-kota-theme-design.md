# Janji Kota — theme design

Date: 20 October 2026. Status: live since October 2026; layout revised 26 December 2026. Slug `janji-kota`, CSS prefix `jk-`.

## Direction

**A city seen through the couple's own photographs.** The invitation moves from a dark, quiet street into daylight and back to the warm light of an evening meeting. Architectural lines frame the content; the people and their moments remain the subject. This is urban documentary told as one route, not a tourist postcard, printed invitation suite, or ballroom programme.

The visual system is concrete white `#F1F0EA`, near-black asphalt `#242A2B`, blue-grey steel `#AAB8BB`, soft fog `#DEE3E1`, and sodium lamp `#E6AE4B`. Amber is a small highlight; body text on pale surfaces is asphalt. Space Grotesk carries names, navigation, and functional copy. Source Serif 4 supplies the quieter personal lines. Photography can be absent without leaving decorative empty frames.

## Journey (revised 26 December 2026: "satu rute")

The first version shared its section layouts with Rona Cetak and Benang
Sriwijaya. The owner approved a new composition: the invitation is one route
through the city. Palette, type and data contract stay the same.

1. **Cover.** Two lines, one per name, join at the date and lead to the open button. One name draws one line.
2. **The route.** An amber line runs down the page. Each chapter is a stop with a station sign.
3. **People.** Round portraits as interchanges, the second on a branch in steel.
4. **Events.** A timetable: one date sign per day, then large departure times. Later stops on the same day keep the date for screen readers.
5. **Countdown.** A departure board with one tile per digit.
6. **Dress code.** The palette drawn as line colours.
7. **Story.** Stops along the route, photos running off the right edge.
8. **Gallery.** One or two rows of train windows at the photos' own ratios, scrolled sideways.
9. **Quote** pauses the route after the gallery.
10. **RSVP** is a boarding pass; gifts are travel cards.
11. **Closing.** The line ends at the last stop.

It stays free of invented maps, coordinates and real transit branding.

## Product contract

- All 18 registered public capabilities are represented. Feature switches, optional content, and package navigation are resolved upstream; this theme never queries Supabase or reads package names.
- Use the shared event-type copy deck, so the visual design can later host other invitation types without wedding-only strings baked into components.
- Keep the first mobile viewport clear: recipient, names, date when supplied, and the open action. Respect 320px width, long names, slow or missing images, and reduced motion.
- Add demo data and placeholder images, catalogue screenshots, self-hosted fonts, social share style, and idempotent catalogue and targeted demo migrations. No real customer content or remote database changes are part of this implementation.

## Release

Deploy the registry and media support before activating the catalogue row. Apply the two Janji Kota migrations only after review; the general developer seed deletes and recreates every demo and must not be used for this production release. Rollback deactivates the row and preserves referenced theme IDs and customer invitations.
