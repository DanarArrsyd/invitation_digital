# Rona Cetak — Theme Design

**Date:** 15 October 2026
**Status:** Live since October 2026; layout revised 26 December 2026

## Direction

Rona Cetak is a contemporary printed invitation for a warm, expressive wedding. Its visual metaphor is a small suite of two-colour paper pieces: an invitation sheet, an event programme, photo prints, a reply slip and a closing note. It is distinct from the existing palace, botanical, ballroom, Riviera and wayang themes.

The page uses warm paper (`#FFF8F0`), dark ink (`#29242A`), raspberry (`#792342`), coral (`#DC735F`) and pale blush (`#F2D5D5`). Contrast-bearing text uses dark ink or white, never coral on paper. Archivo carries bold display and practical text; Instrument Serif italic supplies a restrained handwritten-feeling accent. Avoid fake paper shadows, busy collage, confetti and decorative gradients.

## Storyboard (revised 26 December 2026: "majalah poster")

The first version shared its section layouts with Terra, Janji Kota and Benang.
This version keeps the palette, type and data contract and replaces every
composition with a poster magazine.

1. Cover: a coral poster. The longest word sets the size of the names. Opening lifts the sheet up.
2. Front page: headline strips overlap an edge-to-edge 3:4 portrait.
3. Couple: two halves of one spread, colour-blocked, with photo and text swapped on the second half.
4. Story comes before the programme. Photos run off one edge and the text cuts into them from the other.
5. Programme: tear-off tickets on one sideways strip. The day fills the ticket and the venue sits on the stub.
6. Countdown: the day count fills the width.
7. Dress code: the palette itself fills the spread.
8. Gallery: a dark contact sheet with one lead frame, then numbered frames at their own ratio.
9. RSVP: two poster-size answers. Wishes read as pull quotes. Account numbers are set as headlines.
10. Closing: the front page mirrored.

All 18 public capabilities remain available through the shared normalized contract. All six invitation types use the shared event-copy deck. Navigation respects the invitation's supplied stops and optional content. Motion is limited to the cover and small entrance transitions, with a still reduced-motion state. Long and missing content must work at 320px, 390px, tablet and desktop.

## Release boundary

The migration only registers an idempotent theme catalogue row. Applying it remotely and merging the PR are separate production steps. Demo rows and assets are fictional samples and must never be treated as customer data.
