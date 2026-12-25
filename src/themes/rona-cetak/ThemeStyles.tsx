export function ThemeStyles() {
  return <style>{`
    .rc-theme {
      --rc-paper: #FFF8F0; --rc-white: #FFFCF8; --rc-ink: #29242A;
      --rc-raspberry: #792342; --rc-coral: #DC735F; --rc-blush: #F2D5D5;
      --rc-muted: #655B60; --rc-gutter: clamp(1.25rem, 5vw, 4.5rem);
      --rc-nav-space: calc(62px + max(12px, env(safe-area-inset-bottom)));
      --rc-script: var(--font-rc-script), Georgia, serif;
      --rc-label: var(--font-rc-label), Arial, sans-serif;
      --rc-body: var(--font-rc-text), Arial, sans-serif;
      background: var(--rc-paper); color: var(--rc-ink); color-scheme: light;
      font-family: var(--rc-body); font-size: 1.0625rem; line-height: 1.58;
      overflow-x: clip; overflow-wrap: anywhere; isolation: isolate;
    }
    .rc-theme *, .rc-theme *::before, .rc-theme *::after { box-sizing: border-box; }
    .rc-theme [hidden] { display: none !important; }
    .rc-theme :is(h1, h2, h3, p, blockquote, figure) { margin: 0; }
    .rc-theme :is(h1, h2, h3) { font-family: var(--rc-label); line-height: 1.08; word-spacing: .12em; }
    .rc-theme .rc-script { font-family: var(--rc-label); font-weight: 700; letter-spacing: -.065em; }
    .rc-theme .rc-label { font-family: var(--rc-label); font-size: .72rem; font-weight: 700; letter-spacing: .16em; text-transform: uppercase; }
    .rc-theme :is(button, input, textarea, select) { font: inherit; }
    .rc-theme :is(button, a) { -webkit-tap-highlight-color: transparent; }
    .rc-theme :focus-visible { outline: 3px solid var(--rc-raspberry); outline-offset: 4px; }
    .rc-theme a { color: inherit; text-underline-offset: .2em; }
    .rc-theme .rc-gate { min-height: 100svh; }
    .rc-theme .rc-cover { position: fixed; inset: 0; z-index: 50; overflow-y: auto; overflow-x: clip; background: var(--rc-coral); transition: transform .5s ease, opacity .5s ease, visibility 0s .5s; }
    .rc-theme .rc-gate[data-opened="true"] .rc-cover { transform: translateY(-100%); visibility: hidden; pointer-events: none; }
    .rc-theme .rc-guest-name { font-weight: 700; }
    .rc-theme .rc-action, .rc-theme .rc-form-submit { min-height: 50px; padding: .65rem 1.25rem; border: 1px solid var(--rc-raspberry); background: var(--rc-raspberry); color: white; font-size: .78rem; font-weight: 700; letter-spacing: .04em; cursor: pointer; }
    .rc-theme .rc-action:hover, .rc-theme .rc-form-submit:hover:not(:disabled) { background: var(--rc-ink); border-color: var(--rc-ink); }
    .rc-theme .rc-action:disabled, .rc-theme .rc-form-submit:disabled { opacity: .65; cursor: default; }
    .rc-theme .rc-content { padding-bottom: var(--rc-nav-space); }
    .rc-theme .rc-section { position: relative; padding: clamp(4rem, 8vw, 8rem) var(--rc-gutter); }
    .rc-theme .rc-section-inner { width: min(100%, 1220px); margin-inline: auto; }
    .rc-theme .rc-surface-paper { background: var(--rc-paper); }
    .rc-theme .rc-surface-white { background: var(--rc-white); }
    .rc-theme .rc-surface-blush { background: var(--rc-blush); }
    .rc-theme .rc-surface-ink { background: var(--rc-raspberry); color: white; }
    .rc-theme .rc-section-intro { max-width: 25rem; font-size: .95rem; }
    .rc-theme .rc-media { position: relative; overflow: hidden; background: var(--rc-blush); }
    .rc-theme .rc-media img { object-fit: cover; }
    .rc-theme .rc-image-fallback { display: grid; place-content: center; gap: .5rem; width: 100%; height: 100%; padding: 1rem; text-align: center; color: var(--rc-raspberry); }
    .rc-theme .rc-image-fallback-mark { font: italic 400 clamp(3rem, 10vw, 7rem)/1 var(--rc-script); }
    .rc-theme .rc-image-fallback span:last-child { font-size: .75rem; }
    .rc-theme .rc-event-list, .rc-theme .rc-story-entries, .rc-theme .rc-wishes-list, .rc-theme .rc-gift-list { margin: 0; padding: 0; list-style: none; }
    .rc-theme .rc-text-action { display: inline-flex; align-items: center; gap: .5rem; min-height: 44px; margin-top: .6rem; color: var(--rc-raspberry); font-size: .82rem; font-weight: 700; }
    .rc-theme .rc-calendar-actions { display: flex; flex-wrap: wrap; gap: .6rem; }
    .rc-theme .rc-calendar-actions :is(a, button), .rc-theme .rc-livestream a { display: inline-flex; align-items: center; gap: .5rem; min-height: 48px; padding: .6rem .9rem; border: 1px solid currentColor; background: transparent; color: inherit; text-decoration: none; font-size: .82rem; font-weight: 700; cursor: pointer; }
    .rc-theme .rc-dress-description { max-width: 45rem; }
    .rc-theme .rc-dress-group h3 { margin-bottom: .5rem; font-size: 1.1rem; }
    .rc-theme .rc-gallery-zoom { display: block; width: 100%; padding: 0; border: 0; background: none; cursor: zoom-in; }
    .rc-theme .rc-livestream ul { margin: 0; padding: 0; list-style: none; }
    .rc-theme .rc-livestream li + li { margin-top: .75rem; }
    .rc-theme .rc-interaction-intro { max-width: 34rem; }
    .rc-theme .rc-form { display: grid; gap: 1rem; max-width: 37rem; }
    .rc-theme .rc-form-field { display: grid; gap: .45rem; font-size: .8rem; font-weight: 700; }
    .rc-theme .rc-form-field :is(input, textarea) { width: 100%; min-height: 48px; padding: .8rem .9rem; border: 1px solid currentColor; border-radius: 0; background: var(--rc-white); color: var(--rc-ink); font-size: 1rem; font-weight: 400; }
    .rc-theme .rc-form-field textarea { min-height: 8rem; resize: vertical; }
    .rc-theme .rc-form-recipient { display: grid; gap: .3rem; padding: .9rem 0; border-block: 1px solid currentColor; }
    .rc-theme .rc-form-recipient span { font-size: .78rem; }
    .rc-theme .rc-attendance { margin: 0; padding: 0; border: 0; }
    .rc-theme .rc-attendance legend { margin-bottom: .5rem; font-size: .8rem; font-weight: 700; }
    .rc-theme .rc-form-error { color: #FFD4D4; font-weight: 700; }
    .rc-theme .rc-wishes .rc-form-error { color: var(--rc-raspberry); }
    .rc-theme .rc-form-success { padding: 1.5rem; border: 1px solid currentColor; font-weight: 650; }
    .rc-theme .rc-rsvp .rc-form-submit { background: var(--rc-white); border-color: var(--rc-white); color: var(--rc-raspberry); }
    .rc-theme .rc-wishes .rc-form-submit { background: var(--rc-raspberry); border-color: var(--rc-raspberry); color: var(--rc-white); }
    .rc-theme .rc-rsvp .rc-form-submit:hover:not(:disabled), .rc-theme .rc-wishes .rc-form-submit:hover:not(:disabled) { background: var(--rc-ink); border-color: var(--rc-ink); color: white; }
    .rc-theme .rc-wish-meta { display: flex; flex-wrap: wrap; justify-content: space-between; gap: .5rem; font-size: .76rem; }
    .rc-theme .rc-wishes-empty { opacity: .85; }
    .rc-theme .rc-more-wishes { min-height: 48px; margin-top: 1rem; border: 1px solid currentColor; padding: .6rem 1rem; background: transparent; color: inherit; cursor: pointer; }
    .rc-theme .rc-wish-confirmation { display: block; margin-top: .5rem; font: italic 400 1.5rem var(--rc-script); }
    .rc-theme .rc-gift-provider { font-size: .75rem; font-weight: 700; text-transform: uppercase; letter-spacing: .1em; }
    .rc-theme .rc-gift-owner { font-size: .85rem; }
    .rc-theme .rc-gift-copy-status { color: var(--rc-raspberry); font-size: .76rem; }
    .rc-theme .rc-gift-copy-status:empty { display: none; }
    .rc-theme .rc-nav { position: fixed; z-index: 45; bottom: max(12px, env(safe-area-inset-bottom)); left: 50%; width: min(calc(100% - 1rem), 850px); transform: translateX(-50%); border: 1px solid var(--rc-ink); background: var(--rc-white); color: var(--rc-ink); }
    .rc-theme .rc-nav ul { display: flex; overflow-x: auto; scrollbar-width: none; scroll-snap-type: x mandatory; margin: 0; padding: 3px; list-style: none; }
    .rc-theme .rc-nav ul::-webkit-scrollbar { display: none; }
    .rc-theme .rc-nav li { flex: 1 0 calc(100% / 5.4); min-width: 0; scroll-snap-align: center; }
    .rc-theme .rc-nav a { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: .1rem; min-height: 52px; padding: .2rem .1rem; color: inherit; font-size: .68rem; line-height: 1.1; font-weight: 700; text-decoration: none; }
    .rc-theme .rc-nav a[aria-current="location"] { background: var(--rc-raspberry); color: white; }
    .rc-theme .rc-nav-icon { width: clamp(18px, 5.2vw, 22px); height: clamp(18px, 5.2vw, 22px); flex: none; }
    .rc-theme .rc-nav-label { white-space: nowrap; }
    .rc-theme .rc-music { position: fixed; z-index: 46; right: 1rem; bottom: calc(var(--rc-nav-space) + 1rem); display: grid; place-items: center; width: 48px; height: 48px; border: 1px solid var(--rc-ink); border-radius: 50%; background: var(--rc-white); color: var(--rc-raspberry); cursor: pointer; }
    .rc-theme .rc-lightbox { width: 100vw; max-width: 100vw; height: 100svh; max-height: 100svh; margin: 0; padding: 0; border: 0; background: transparent; color: white; }
    .rc-theme .rc-lightbox::backdrop { background: rgba(25, 18, 24, .94); }
    .rc-theme .rc-lightbox-body { display: flex; flex-direction: column; height: 100%; padding: max(1rem, env(safe-area-inset-top)) var(--rc-gutter) max(1rem, env(safe-area-inset-bottom)); pointer-events: none; }
    .rc-theme .rc-lightbox-frame { position: relative; flex: 1; min-height: 0; }
    .rc-theme .rc-lightbox-frame > * { position: absolute; inset: 0; background: transparent; }
    .rc-theme .rc-lightbox-frame img { object-fit: contain; }
    .rc-theme .rc-lightbox-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .75rem; padding-top: 1rem; pointer-events: auto; }
    .rc-theme .rc-lightbox-caption { margin: 0; font-size: .82rem; }
    .rc-theme .rc-lightbox-btn { min-width: 44px; min-height: 44px; padding: .5rem; border: 1px solid white; background: transparent; color: white; cursor: pointer; }
    @media (min-width: 768px) {
      .rc-theme .rc-interaction-body { max-width: 38rem; margin-left: auto; }
      .rc-theme .rc-nav li { flex: 1 1 auto; }
      .rc-theme .rc-nav a { padding: .3rem .35rem; }
    }
    @media (max-width: 767px) {
      .rc-theme .rc-action { width: 100%; }
      .rc-theme .rc-nav-label { font-size: .68rem; }
    }
    @media (max-width: 360px) {
      .rc-theme .rc-nav-label { font-size: .66rem; letter-spacing: -.02em; }
    }
    /* Cover: a flooded poster, the names set as large as the sheet allows. */
    .rc-theme .rc-cover-sheet { min-height: 100svh; display: grid; }
    .rc-theme .rc-cover-layout { display: grid; grid-template-rows: 1fr auto auto; row-gap: 1.25rem; min-width: 0; padding: clamp(1.25rem, 4vw, 3rem); }
    .rc-theme .rc-cover-topline { display: flex; flex-wrap: wrap; justify-content: space-between; gap: .3rem 1.5rem; font-size: .95rem; font-weight: 700; line-height: 1.3; }
    .rc-theme .rc-cover-title { align-self: end; min-width: 0; }
    .rc-theme .rc-cover-names { font-size: clamp(2.7rem, min(calc(150vw / var(--rc-longest, 8)), 25svh), 19rem); font-weight: 850; letter-spacing: -.075em; line-height: .82; overflow-wrap: anywhere; }
    .rc-theme .rc-cover-names > span { display: block; }
    .rc-theme .rc-cover-names > span:last-child { text-align: right; }
    .rc-theme .rc-cover-names em { display: block; margin-block: -.04em .02em; padding-left: .1em; color: var(--rc-white); font: italic 400 .62em/1 var(--rc-script); }
    .rc-theme .rc-cover-recipient { display: flex; align-items: end; justify-content: space-between; gap: 1rem; min-width: 0; padding-top: 1rem; border-top: 4px solid var(--rc-ink); }
    .rc-theme .rc-cover-recipient p:first-child { font-size: .85rem; }

    /* Headline strips: ink type on solid paper, cut line by line. */
    .rc-theme .rc-strip { padding: .02em .14em .08em; background: var(--rc-raspberry); color: var(--rc-white); box-decoration-break: clone; -webkit-box-decoration-break: clone; }
    .rc-theme .rc-section-heading { display: grid; gap: .75rem; margin-bottom: clamp(1.75rem, 5vw, 3.5rem); }
    .rc-theme .rc-section-heading h2 { font-size: clamp(3rem, 14vw, 9rem); font-weight: 850; letter-spacing: -.075em; line-height: .86; text-wrap: balance; }

    .rc-theme .rc-hero { padding: 0; background: var(--rc-coral); }
    .rc-theme .rc-hero .rc-section-inner { width: 100%; max-width: none; }
    .rc-theme .rc-hero-copy { position: relative; z-index: 1; padding: clamp(2.5rem, 9vw, 5rem) var(--rc-gutter) 0; }
    .rc-theme .rc-hero-copy h2 { font-size: clamp(3.4rem, 18vw, 11rem); font-weight: 850; letter-spacing: -.07em; line-height: 1.02; }
    .rc-theme .rc-hero-image { width: 100%; margin-top: -1.9rem; }
    .rc-theme .rc-hero-message { padding: 1.75rem var(--rc-gutter) 2.5rem; max-width: 46rem; font-size: 1.1rem; font-weight: 550; }
    .rc-theme .rc-hero-text-only { padding-block: 3rem 1rem; }

    .rc-theme .rc-quote { padding: clamp(3.5rem, 12vw, 8rem) var(--rc-gutter); background: var(--rc-white); }
    .rc-theme .rc-quote blockquote { max-width: 68rem; margin: auto; color: var(--rc-raspberry); font: italic 400 clamp(2.15rem, 9.4vw, 5.4rem)/1.04 var(--rc-script); letter-spacing: -.02em; }

    /* Two people, two halves of one spread. */
    .rc-theme .rc-couple { padding-inline: 0; padding-bottom: 0; }
    .rc-theme .rc-couple .rc-section-inner { width: 100%; max-width: none; }
    .rc-theme .rc-couple .rc-section-heading { padding-inline: var(--rc-gutter); }
    .rc-theme .rc-people { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .rc-theme .rc-people[data-count="1"] { grid-template-columns: minmax(0, 1fr); }
    .rc-theme .rc-person { display: flex; min-width: 0; flex-direction: column; background: var(--rc-blush); }
    .rc-theme .rc-person:nth-child(4n + 1), .rc-theme .rc-person:nth-child(4n) { background: var(--rc-raspberry); color: var(--rc-white); }
    .rc-theme .rc-person:nth-child(even) .rc-person-copy { order: -1; }
    .rc-theme .rc-person:last-child:nth-child(odd):not(:first-child) { grid-column: 1 / -1; }
    .rc-theme .rc-person-portrait { width: 100%; }
    .rc-theme .rc-person-copy { flex: 1; padding: clamp(1rem, 4vw, 3rem) clamp(.85rem, 3.5vw, 3rem) clamp(1.5rem, 5vw, 3.5rem); font-size: clamp(.88rem, 2.2vw, 1.05rem); line-height: 1.45; }
    .rc-theme .rc-person-copy h3 { font-size: clamp(1.55rem, 7vw, 5.2rem); line-height: .95; hyphens: auto; }
    .rc-theme .rc-parents { margin-top: 1rem; }
    .rc-theme .rc-parents p:first-child { font-weight: 700; }
    .rc-theme .rc-instagram { min-height: 44px; }

    /* Story spreads: the photo runs off one edge, the text cuts into it from the other. */
    .rc-theme .rc-story { padding-inline: 0; }
    .rc-theme .rc-story .rc-section-inner { width: 100%; max-width: none; }
    .rc-theme .rc-story .rc-section-heading { padding-inline: var(--rc-gutter); }
    .rc-theme .rc-story-entry + .rc-story-entry { margin-top: clamp(2.5rem, 8vw, 6rem); }
    .rc-theme .rc-story-entry .rc-media { width: 86%; }
    .rc-theme .rc-story-copy { position: relative; width: min(82%, 34rem); margin: -3rem 0 0 auto; padding: 1.1rem var(--rc-gutter) .5rem 1.1rem; background: var(--rc-white); }
    .rc-theme .rc-story-entry:nth-child(even) .rc-media { margin-left: auto; }
    .rc-theme .rc-story-entry:nth-child(even) .rc-story-copy { margin-left: 0; padding-inline: var(--rc-gutter) 1.1rem; }
    .rc-theme .rc-story-text-only .rc-story-copy { margin-top: 0; }
    .rc-theme .rc-story-date { display: block; color: var(--rc-raspberry); font-size: clamp(2.6rem, 13vw, 7rem); font-weight: 850; letter-spacing: -.075em; line-height: .9; }
    .rc-theme time.rc-story-date { font-size: clamp(1.4rem, 6vw, 2.6rem); letter-spacing: -.04em; }
    .rc-theme .rc-story-copy h3 { margin: .6rem 0 .5rem; font-size: clamp(1.35rem, 3vw, 2rem); letter-spacing: -.035em; }

    /* Programme as tear-off tickets on one strip. */
    .rc-theme .rc-event-list { display: flex; gap: .85rem; margin-inline: calc(var(--rc-gutter) * -1); padding: 0 var(--rc-gutter) .75rem; overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding-inline: var(--rc-gutter); }
    .rc-theme .rc-event { display: flex; flex: 0 0 min(82%, 23rem); flex-direction: column; scroll-snap-align: start; background: var(--rc-white); }
    .rc-theme .rc-event-list[data-count="1"] .rc-event { flex-basis: 100%; }
    .rc-theme .rc-event-main { flex: 1; padding: 1.1rem 1.25rem 1.4rem; }
    .rc-theme .rc-event-index { font-size: .85rem; color: var(--rc-muted); }
    .rc-theme .rc-event-main h3 { margin-top: .3rem; font-size: 1.6rem; font-weight: 800; letter-spacing: -.045em; }
    .rc-theme .rc-event-main time { display: block; margin-top: .75rem; font-weight: 700; }
    .rc-theme .rc-event-day { display: block; color: var(--rc-raspberry); font-size: clamp(7rem, 36vw, 10rem); font-weight: 850; letter-spacing: -.09em; line-height: .82; margin-left: -.05em; padding-bottom: .1em; }
    .rc-theme .rc-event-time { font-weight: 700; }
    .rc-theme .rc-event-place { position: relative; min-height: 9.5rem; padding: 1.25rem; border-top: 3px dashed var(--rc-blush); background: var(--rc-raspberry); color: var(--rc-white); }
    .rc-theme .rc-event-place::before, .rc-theme .rc-event-place::after { content: ""; position: absolute; top: -.75rem; width: 1.5rem; height: 1.5rem; border-radius: 50%; background: var(--rc-blush); }
    .rc-theme .rc-event-place::before { left: -.75rem; }
    .rc-theme .rc-event-place::after { right: -.75rem; }
    .rc-theme .rc-event { overflow: hidden; }
    .rc-theme .rc-event-venue { font-weight: 800; }
    .rc-theme .rc-event-place .rc-text-action { color: var(--rc-white); }

    .rc-theme .rc-countdown { background: var(--rc-raspberry); color: var(--rc-white); }
    .rc-theme .rc-countdown-units { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1rem; margin: 0 0 2rem; }
    .rc-theme .rc-countdown-units div { display: flex; flex-direction: column-reverse; }
    .rc-theme .rc-countdown-units div[data-lead] { grid-column: 1 / -1; }
    .rc-theme .rc-countdown-units dt { font-size: .95rem; font-weight: 700; }
    .rc-theme .rc-countdown-units dd { margin: 0; font-size: clamp(2.6rem, 14vw, 7rem); font-weight: 850; letter-spacing: -.075em; line-height: .95; font-variant-numeric: tabular-nums; }
    .rc-theme .rc-countdown-units div[data-lead] dd { margin-left: -.04em; font-size: clamp(8rem, 42vw, 24rem); line-height: .8; padding-bottom: .06em; }

    /* The palette itself fills the spread. */
    .rc-theme .rc-dress-groups { display: grid; gap: 1.75rem; margin-top: 1.75rem; }
    .rc-theme .rc-dress-group ul { display: flex; margin: 0 calc(var(--rc-gutter) * -1); padding: 0; list-style: none; }
    .rc-theme .rc-dress-group li { flex: 1; }
    .rc-theme .rc-dress-swatch { display: block; height: clamp(8rem, 34vw, 16rem); box-shadow: inset 0 0 0 1px rgb(41 36 42 / .12); }

    /* Contact sheet: one lead frame, then numbered frames at their own ratio. */
    .rc-theme .rc-gallery { background: var(--rc-ink); color: var(--rc-white); }
    .rc-theme .rc-gallery-grid { columns: 2; column-gap: .6rem; }
    .rc-theme .rc-gallery-item { break-inside: avoid; margin-bottom: .6rem; }
    .rc-theme .rc-gallery-item[data-gallery-span="all"] { column-span: all; margin-bottom: 1rem; }
    .rc-theme .rc-gallery-item figcaption { padding: .3rem 0 .35rem; font-size: .8rem; font-variant-numeric: tabular-nums; }
    .rc-theme .rc-gallery-zoom:focus-visible { outline-color: var(--rc-coral); }

    .rc-theme .rc-rsvp { background: var(--rc-coral); color: var(--rc-ink); }
    .rc-theme .rc-attendance-choices { display: grid; gap: .6rem; }
    .rc-theme .rc-attendance-choices button { min-height: 5.5rem; padding: .5rem 1rem; border: 3px solid var(--rc-ink); background: transparent; color: var(--rc-ink); font-size: clamp(2.2rem, 11vw, 4.2rem); font-weight: 850; letter-spacing: -.065em; word-spacing: .12em; line-height: 1; text-align: left; cursor: pointer; }
    .rc-theme .rc-attendance-choices button[aria-pressed="true"] { background: var(--rc-ink); color: var(--rc-white); }
    .rc-theme .rc-rsvp .rc-form-error { padding: .6rem .8rem; background: var(--rc-white); color: var(--rc-raspberry); }

    /* Guest notes as pull quotes. */
    .rc-theme .rc-wishes-feed { margin-top: 3.5rem; }
    .rc-theme .rc-wishes-list li { padding: 1.4rem 0; border-top: 4px solid var(--rc-raspberry); }
    .rc-theme .rc-wishes-list li { display: flex; flex-direction: column-reverse; gap: .7rem; }
    .rc-theme .rc-wishes-list p { font: italic 400 clamp(1.5rem, 6vw, 2.3rem)/1.15 var(--rc-script); }

    .rc-theme .rc-gift { background: var(--rc-blush); }
    .rc-theme .rc-gift-account { display: grid; gap: .9rem; padding: 1.4rem 0; border-top: 4px solid var(--rc-ink); }
    .rc-theme .rc-gift-account > button { justify-self: start; min-height: 48px; padding: .6rem 1.1rem; border: 2px solid var(--rc-ink); background: transparent; color: var(--rc-ink); font-size: .9rem; font-weight: 700; cursor: pointer; }
    .rc-theme .rc-gift-account > button:hover { background: var(--rc-ink); color: var(--rc-white); }
    .rc-theme .rc-gift-number { margin: .2rem 0; font-size: clamp(2.1rem, 11vw, 5rem); font-weight: 850; letter-spacing: -.06em; line-height: 1; }

    .rc-theme .rc-closing { padding: 0; }
    .rc-theme .rc-closing .rc-section-inner { display: flex; width: 100%; max-width: none; flex-direction: column-reverse; }
    .rc-theme .rc-closing-image { width: 100%; }
    .rc-theme .rc-closing-copy { position: relative; z-index: 1; margin-top: -2.2rem; padding: 0 var(--rc-gutter) 3.5rem; }
    .rc-theme .rc-closing-text-only .rc-closing-copy { margin-top: 3.5rem; }
    .rc-theme .rc-closing-copy h2 { margin-bottom: 1.5rem; font-size: clamp(3rem, 16vw, 9rem); font-weight: 850; line-height: 1.02; }
    .rc-theme .rc-closing .rc-strip { background: var(--rc-coral); color: var(--rc-ink); }
    .rc-theme .rc-closing-copy p { max-width: 35rem; }

    @media (min-width: 768px) {
      .rc-theme .rc-hero .rc-section-inner { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); grid-template-rows: 1fr auto; }
      .rc-theme .rc-hero-copy { padding-right: 0; margin-right: -12%; }
      .rc-theme .rc-hero-image { grid-column: 2; grid-row: 1 / 3; margin-top: 0; }
      .rc-theme .rc-hero-message { align-self: end; }
      .rc-theme .rc-hero-text-only .rc-section-inner { display: block; }
      .rc-theme .rc-people[data-count="1"] .rc-person { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: end; }
      .rc-theme .rc-story-entry { position: relative; }
      .rc-theme .rc-story-entry .rc-media { width: 58%; }
      .rc-theme .rc-story-copy { width: 50%; margin-top: -7rem; padding: 2rem var(--rc-gutter) 1rem 2rem; }
      .rc-theme .rc-event-list { gap: 1.25rem; }
      .rc-theme .rc-event { flex: 1 0 20rem; }
      .rc-theme .rc-dress-group ul { margin-inline: 0; }
      .rc-theme .rc-gallery-grid { columns: 4; column-gap: 1rem; }
      .rc-theme .rc-gallery-item[data-gallery-span="all"] { width: 62%; }
      .rc-theme .rc-wishes-list { columns: 2; column-gap: 3rem; }
      .rc-theme .rc-wishes-list li { break-inside: avoid; }
      .rc-theme .rc-gift-account { grid-template-columns: 1fr auto; }
      .rc-theme .rc-closing .rc-section-inner { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); align-items: end; }
      .rc-theme .rc-closing-copy { margin: 0 -12% 0 0; }
      .rc-theme .rc-rsvp .rc-section-inner { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); align-items: start; gap: 3rem; }
      .rc-theme .rc-gift-account > button { align-self: center; }
      .rc-theme .rc-closing-text-only .rc-section-inner { display: block; }
    }
    @media (max-width: 767px) {
      .rc-theme .rc-cover-recipient { align-items: stretch; flex-direction: column; }
    }
    @media (max-height: 700px) {
      .rc-theme .rc-cover-layout { row-gap: .75rem; padding-block: 1rem; }
    }
    @media (prefers-reduced-motion: reduce) {
      .rc-theme *, .rc-theme *::before, .rc-theme *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }
    }
  `}</style>;
}
