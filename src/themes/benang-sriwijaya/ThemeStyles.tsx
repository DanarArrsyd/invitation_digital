export function ThemeStyles() {
  return <style>{`
    .bs-theme {
      --bs-ground: #F6F0E6; --bs-light: #FFFBF5; --bs-ink: #30251F;
      --bs-plum: #512735; --bs-thread: #A97C42; --bs-blush: #EFE1D9; --bs-rule: #C4AA9A;
      --bs-muted: #725F57; --bs-gutter: clamp(1.25rem, 5vw, 4.5rem);
      --bs-nav-space: calc(62px + max(12px, env(safe-area-inset-bottom)));
      --bs-script: var(--font-bs-script), Georgia, serif;
      --bs-label: var(--font-bs-label), Arial, sans-serif;
      --bs-body: var(--font-bs-text), Arial, sans-serif;
      background: var(--bs-ground); color: var(--bs-ink); color-scheme: light;
      font-family: var(--bs-body); font-size: 1.0625rem; line-height: 1.58;
      overflow-x: clip; overflow-wrap: anywhere; isolation: isolate;
    }
    .bs-theme *, .bs-theme *::before, .bs-theme *::after { box-sizing: border-box; }
    .bs-theme [hidden] { display: none !important; }
    .bs-theme :is(h1, h2, h3, p, blockquote, figure) { margin: 0; }
    .bs-theme :is(h1, h2, h3) { font-family: var(--bs-label); line-height: 1.08; }
    .bs-theme :is(button, input, textarea, select) { font: inherit; }
    .bs-theme :is(button, a) { -webkit-tap-highlight-color: transparent; }
    .bs-theme :focus-visible { outline: 3px solid var(--bs-plum); outline-offset: 4px; }
    .bs-theme a { color: inherit; text-underline-offset: .2em; }
    .bs-theme .bs-gate { min-height: 100svh; }
    .bs-theme .bs-guest-name { font-weight: 700; }
    .bs-theme .bs-content { padding-bottom: var(--bs-nav-space); }
    .bs-theme .bs-media { position: relative; overflow: hidden; background: var(--bs-blush); }
    .bs-theme .bs-media img { object-fit: cover; }
    .bs-theme .bs-image-fallback { display: grid; place-content: center; gap: .5rem; width: 100%; height: 100%; padding: 1rem; text-align: center; color: var(--bs-plum); }
    .bs-theme .bs-image-fallback-mark { font: 500 2.4rem/1 var(--bs-script); }
    .bs-theme .bs-image-fallback span:last-child { font-size: .75rem; }
    .bs-theme .bs-event-list, .bs-theme .bs-story-entries, .bs-theme .bs-wishes-list, .bs-theme .bs-gift-list { margin: 0; padding: 0; list-style: none; }
    .bs-theme .bs-dress-group h3 { margin-bottom: .5rem; font-size: 1.1rem; }
    .bs-theme .bs-livestream ul { margin: 0; padding: 0; list-style: none; }
    .bs-theme .bs-livestream li + li { margin-top: .75rem; }
    .bs-theme .bs-form-field { display: grid; gap: .45rem; font-size: .8rem; font-weight: 700; }
    .bs-theme .bs-form-field :is(input, textarea) { width: 100%; min-height: 48px; padding: .8rem .9rem; border: 1px solid currentColor; border-radius: 0; background: var(--bs-light); color: var(--bs-ink); font-size: 1rem; font-weight: 400; }
    .bs-theme .bs-form-field textarea { min-height: 8rem; resize: vertical; }
    .bs-theme .bs-form-recipient { display: grid; gap: .3rem; padding: .9rem 0; border-block: 1px solid currentColor; }
    .bs-theme .bs-form-recipient span { font-size: .78rem; }
    .bs-theme .bs-attendance { margin: 0; padding: 0; border: 0; }
    .bs-theme .bs-attendance legend { margin-bottom: .5rem; font-size: .8rem; font-weight: 700; }
    .bs-theme .bs-form-success { padding: 1.5rem; border: 1px solid currentColor; font-weight: 650; }
    .bs-theme .bs-wishes-empty { opacity: .85; }
    .bs-theme .bs-wish-confirmation { display: block; margin-top: .5rem; font: italic 400 1.5rem var(--bs-script); }
    .bs-theme .bs-gift-owner { font-size: .85rem; }
    .bs-theme .bs-gift-copy-status { color: var(--bs-plum); font-size: .76rem; }
    .bs-theme .bs-gift-copy-status:empty { display: none; }
    .bs-theme .bs-nav ul { display: flex; overflow-x: auto; scrollbar-width: none; scroll-snap-type: x mandatory; margin: 0; padding: 3px; list-style: none; }
    .bs-theme .bs-nav ul::-webkit-scrollbar { display: none; }
    .bs-theme .bs-nav li { flex: 1 0 calc(100% / 5.4); min-width: 0; scroll-snap-align: center; }
    .bs-theme .bs-nav a { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: .1rem; min-height: 52px; padding: .2rem .1rem; color: inherit; font-size: .68rem; line-height: 1.1; font-weight: 700; text-decoration: none; }
    .bs-theme .bs-nav-icon { width: clamp(18px, 5.2vw, 22px); height: clamp(18px, 5.2vw, 22px); flex: none; }
    .bs-theme .bs-nav-label { white-space: nowrap; }
    .bs-theme .bs-lightbox { width: 100vw; max-width: 100vw; height: 100svh; max-height: 100svh; margin: 0; padding: 0; border: 0; background: transparent; color: white; }
    .bs-theme .bs-lightbox::backdrop { background: rgba(20, 27, 31, .96); }
    .bs-theme .bs-lightbox-body { display: flex; flex-direction: column; height: 100%; padding: max(1rem, env(safe-area-inset-top)) var(--bs-gutter) max(1rem, env(safe-area-inset-bottom)); pointer-events: none; }
    .bs-theme .bs-lightbox-frame { position: relative; flex: 1; min-height: 0; }
    .bs-theme .bs-lightbox-frame > * { position: absolute; inset: 0; background: transparent; }
    .bs-theme .bs-lightbox-frame img { object-fit: contain; }
    .bs-theme .bs-lightbox-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .75rem; padding-top: 1rem; pointer-events: auto; }
    .bs-theme .bs-lightbox-caption { margin: 0; font-size: .82rem; }
    .bs-theme .bs-lightbox-btn { min-width: 44px; min-height: 44px; padding: .5rem; border: 1px solid white; background: transparent; color: white; cursor: pointer; }
    /* One length of cloth: a woven border on both edges, every chapter centred between them. The geometry is abstract. */
    .bs-theme {
      --bs-gold: #D3AE75; --bs-rail: clamp(14px, 4.6vw, 76px); --bs-gutter: clamp(1.1rem, 4.5vw, 4rem);
      --bs-weave:
        conic-gradient(from 45deg at 50% 50%, transparent 0 25%, rgb(211 174 117 / .34) 0 50%, transparent 0 75%, rgb(211 174 117 / .34) 0) 50% 0 / 14px 14px;
    }
    .bs-theme .bs-script, .bs-theme :is(h1, h2, h3) { font-family: var(--bs-script); font-weight: 500; letter-spacing: -.03em; }
    .bs-theme .bs-content { background: var(--bs-weave), var(--bs-plum); }

    .bs-theme .bs-cover { position: fixed; inset: 0; z-index: 50; overflow-y: auto; overflow-x: clip; background: var(--bs-weave), var(--bs-plum); clip-path: inset(0); transition: clip-path .7s cubic-bezier(.6, 0, .3, 1), visibility 0s .7s; }
    .bs-theme .bs-gate[data-opened="true"] .bs-cover { clip-path: inset(0 50%); visibility: hidden; pointer-events: none; }
    .bs-theme .bs-cover-frame { display: grid; min-height: 100svh; place-items: center; padding: clamp(.8rem, 2.5vh, 2rem) clamp(1.1rem, 5vw, 3rem); }
    .bs-theme .bs-cover-layout { display: grid; grid-template-rows: 1fr auto; width: min(100%, 34rem); min-height: min(calc(100svh - 1.6rem), 54rem); padding: clamp(6rem, 17vh, 9.5rem) clamp(1.25rem, 6vw, 3.5rem) clamp(4.5rem, 12vh, 7rem); background: var(--bs-light); clip-path: polygon(50% 0, 100% 13%, 100% 87%, 50% 100%, 0 87%, 0 13%); text-align: center; }
    .bs-theme .bs-cover-title { align-self: center; min-width: 0; }
    .bs-theme .bs-cover-label { color: var(--bs-muted); font-size: 1rem; }
    .bs-theme .bs-cover-names { margin-block: .35em; color: var(--bs-plum); font-size: clamp(2.6rem, 17vw, 6rem); line-height: .86; }
    .bs-theme .bs-cover-names > span { display: block; }
    .bs-theme .bs-cover-names em { display: block; color: var(--bs-thread); font: italic 400 .5em/1.15 var(--bs-script); }
    .bs-theme .bs-cover-date { display: block; font-size: 1.05rem; font-weight: 600; }
    .bs-theme .bs-cover-recipient { display: grid; justify-items: center; gap: 1rem; min-width: 0; padding-top: 1.25rem; }
    .bs-theme .bs-cover-recipient p:first-child { color: var(--bs-muted); font-size: .9rem; }
    .bs-theme .bs-guest-name { font-weight: 700; }
    .bs-theme :is(.bs-action, .bs-form-submit) { min-height: 52px; padding: .7rem 2rem; border: 0; background: var(--bs-plum); color: var(--bs-light); font-size: .95rem; font-weight: 700; cursor: pointer; }
    .bs-theme :is(.bs-action, .bs-form-submit):hover:not(:disabled) { background: var(--bs-ink); }
    .bs-theme .bs-form-submit:disabled { opacity: .6; cursor: default; }

    .bs-theme :is(.bs-section, .bs-quote) { position: relative; margin-inline: var(--bs-rail); padding: clamp(3.75rem, 9vw, 7.5rem) var(--bs-gutter); text-align: center; }
    .bs-theme :is(.bs-section, .bs-quote)::before { content: ""; position: absolute; inset: 0 0 auto; height: 11px; background: conic-gradient(from 135deg at 50% 0, var(--bs-tooth, var(--bs-plum)) 90deg, transparent 0) 50% 0 / 22px 11px repeat-x; }
    .bs-theme .bs-section-inner { width: min(100%, 60rem); margin-inline: auto; }
    .bs-theme .bs-surface-ground { background: var(--bs-ground); }
    .bs-theme .bs-surface-light { background: var(--bs-light); }
    .bs-theme .bs-surface-blush { background: var(--bs-blush); }
    .bs-theme .bs-surface-plum { --bs-tooth: var(--bs-gold); background: var(--bs-plum); color: var(--bs-light); }
    .bs-theme .bs-section-heading { display: grid; justify-items: center; gap: 1rem; margin-bottom: clamp(1.75rem, 5vw, 3.25rem); }
    .bs-theme .bs-section-heading h2 { font-size: clamp(2.7rem, 11.5vw, 5.6rem); line-height: .92; text-wrap: balance; }
    .bs-theme .bs-stitch { width: 5.5rem; height: 11px; background: conic-gradient(from 45deg at 50% 50%, var(--bs-thread) 90deg, transparent 0 180deg, var(--bs-thread) 0 270deg, transparent 0) 0 0 / 11px 11px; }
    .bs-theme .bs-surface-plum .bs-stitch { background: conic-gradient(from 45deg at 50% 50%, var(--bs-gold) 90deg, transparent 0 180deg, var(--bs-gold) 0 270deg, transparent 0) 0 0 / 11px 11px; }
    .bs-theme .bs-section-intro { max-width: 30rem; }

    .bs-theme .bs-hero::before { display: none; }
    .bs-theme .bs-hero .bs-section-inner { width: min(100%, 34rem); }
    .bs-theme .bs-hero { padding-top: clamp(2.5rem, 7vw, 5rem); }
    .bs-theme .bs-hero-copy h2 { color: var(--bs-plum); font-size: clamp(3rem, 15vw, 6.6rem); line-height: .88; }
    .bs-theme .bs-hero-image { width: 100%; margin-top: 1.75rem; clip-path: polygon(50% 0, 100% 15%, 100% 100%, 0 100%, 0 15%); }
    .bs-theme .bs-hero-message { max-width: 32rem; margin: 1.75rem auto 0; }
    .bs-theme .bs-hero-text-only { padding-block: 5rem; }

    /* Portraits as lozenges; a pair tiles edge to edge. */
    .bs-theme .bs-people { display: grid; gap: 3rem; }
    .bs-theme .bs-couple .bs-section-inner { width: min(100%, 44rem); container-type: inline-size; }
    .bs-theme .bs-person { display: grid; justify-items: center; gap: 1.25rem; }
    .bs-theme .bs-person-portrait { width: min(82%, 26rem); clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%); }
    .bs-theme .bs-people[data-interlocked] { grid-template-columns: repeat(6, minmax(0, 1fr)); grid-template-rows: repeat(3, 33.333cqw) auto; gap: 0; }
    .bs-theme .bs-people[data-interlocked] .bs-person { display: contents; }
    .bs-theme .bs-people[data-interlocked] .bs-person-portrait { width: 100%; }
    .bs-theme .bs-people[data-interlocked] .bs-person:first-child .bs-person-portrait { grid-area: 1 / 1 / 3 / 5; }
    .bs-theme .bs-people[data-interlocked] .bs-person:last-child .bs-person-portrait { grid-area: 2 / 3 / 4 / 7; margin: 4px 0 0 4px; }
    .bs-theme .bs-people[data-interlocked] .bs-person-copy { grid-row: 4; margin-top: 1.5rem; padding-inline: .5rem; }
    .bs-theme .bs-people[data-interlocked] .bs-person:first-child .bs-person-copy { grid-column: 1 / 4; }
    .bs-theme .bs-people[data-interlocked] .bs-person:last-child .bs-person-copy { grid-column: 4 / 7; border-left: 1px solid var(--bs-rule); }
    .bs-theme .bs-person-copy { font-size: .95rem; line-height: 1.5; }
    .bs-theme .bs-person-copy h3 { color: var(--bs-plum); font-size: clamp(1.7rem, 7vw, 3.2rem); line-height: .95; }
    .bs-theme .bs-parents { margin-top: .8rem; }
    .bs-theme .bs-parents p:first-child { color: var(--bs-muted); }
    .bs-theme .bs-instagram { min-height: 44px; }

    .bs-theme .bs-quote { --bs-tooth: var(--bs-gold); background: var(--bs-plum); color: var(--bs-light); }
    .bs-theme .bs-quote blockquote { max-width: 44rem; margin: auto; font: 500 clamp(1.7rem, 7vw, 3.4rem)/1.18 var(--bs-script); text-wrap: balance; }

    .bs-theme .bs-event { position: relative; padding-block: clamp(2rem, 6vw, 3.5rem); }
    .bs-theme .bs-event:first-child { padding-top: 0; }
    .bs-theme .bs-event:last-child { padding-bottom: 0; }
    .bs-theme .bs-event + .bs-event::before { content: ""; position: absolute; top: 0; left: 50%; width: min(100%, 22rem); height: 11px; background: conic-gradient(from 135deg at 50% 0, var(--bs-tooth, var(--bs-plum)) 90deg, transparent 0) 50% 0 / 22px 11px repeat-x; --bs-tooth: var(--bs-thread); transform: translateX(-50%); }
    .bs-theme .bs-event-date { display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); align-items: center; gap: .9rem; max-width: 30rem; margin-inline: auto; }
    .bs-theme .bs-event-date > span { padding-block: .55rem; border-block: 1px solid var(--bs-thread); font-weight: 600; line-height: 1.3; }
    .bs-theme .bs-event-date strong { color: var(--bs-plum); font: 500 clamp(4.6rem, 23vw, 7.5rem)/.78 var(--bs-script); letter-spacing: -.05em; font-variant-numeric: lining-nums; }
    .bs-theme .bs-event-main h3 { margin-top: 1.25rem; font-size: clamp(2.1rem, 9vw, 3.4rem); line-height: .95; }
    .bs-theme .bs-event-time { margin-top: .5rem; font-weight: 700; }
    .bs-theme .bs-event-place { max-width: 28rem; margin: .8rem auto 0; }
    .bs-theme .bs-event-venue { font-weight: 700; }
    .bs-theme .bs-event-address { color: var(--bs-muted); }
    .bs-theme .bs-text-action { display: inline-flex; align-items: center; gap: .5rem; min-height: 46px; margin-top: .8rem; padding: .3rem 1.2rem; border: 1px solid var(--bs-plum); color: var(--bs-plum); font-size: .92rem; font-weight: 700; text-decoration: none; }

    .bs-theme .bs-countdown { --bs-tooth: var(--bs-gold); background: var(--bs-ink); color: var(--bs-light); }
    .bs-theme .bs-countdown-units { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); max-width: 38rem; margin: 0 auto 2rem; }
    .bs-theme .bs-countdown-units div { display: flex; min-width: 0; flex-direction: column-reverse; gap: .6rem; }
    .bs-theme .bs-countdown-units dt { font-size: .92rem; }
    .bs-theme .bs-countdown-units dd { display: grid; aspect-ratio: 1; margin: 0; place-items: center; background: var(--bs-gold); clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%); color: var(--bs-ink); font: 600 clamp(1.35rem, 6.6vw, 3.1rem)/1 var(--bs-script); font-variant-numeric: lining-nums tabular-nums; }
    .bs-theme .bs-calendar-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: .6rem; }
    .bs-theme .bs-calendar-actions :is(a, button), .bs-theme .bs-livestream a { display: inline-flex; align-items: center; gap: .5rem; min-height: 48px; padding: .6rem 1rem; border: 1px solid var(--bs-gold); background: transparent; color: inherit; font-size: .9rem; font-weight: 700; text-decoration: none; cursor: pointer; }

    .bs-theme .bs-dress-description { max-width: 34rem; margin-inline: auto; }
    .bs-theme .bs-dress-groups { display: grid; gap: 1.75rem; margin-top: 1.5rem; }
    .bs-theme .bs-dress-group ul { display: flex; justify-content: center; margin: 0; padding: 0; list-style: none; }
    .bs-theme .bs-dress-group li + li { margin-left: -1.1rem; }
    .bs-theme .bs-dress-swatch { display: block; width: clamp(5rem, 24vw, 8rem); aspect-ratio: 1; clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%); }
    .bs-theme .bs-dress-group li { filter: drop-shadow(0 0 1px rgb(48 37 31 / .55)); }

    /* The thread crosses from one memory to the next. */
    .bs-theme .bs-story-entry { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: center; gap: clamp(1rem, 4vw, 3.5rem); }
    .bs-theme .bs-story-text-only { grid-template-columns: minmax(0, 1fr); }
    .bs-theme .bs-story-entry + .bs-story-entry { position: relative; padding-top: clamp(4rem, 12vw, 7rem); }
    .bs-theme .bs-story-entry + .bs-story-entry::before { content: ""; position: absolute; inset: 0 25% auto; height: clamp(4rem, 12vw, 7rem); background: linear-gradient(to top right, transparent calc(50% - 1px), var(--bs-thread) calc(50% - 1px) calc(50% + 1px), transparent calc(50% + 1px)); transform: scaleX(-1); }
    .bs-theme .bs-story-entry:nth-child(odd):not(:first-child)::before { transform: none; }
    .bs-theme .bs-story-entry:nth-child(even) .bs-media { order: 2; }
    .bs-theme .bs-story-entry .bs-media { width: 100%; }
    .bs-theme .bs-story-date { color: var(--bs-muted); font-weight: 700; }
    .bs-theme .bs-story-copy h3 { margin: .3rem 0 .6rem; color: var(--bs-plum); font-size: clamp(1.7rem, 7vw, 3rem); line-height: .95; }
    .bs-theme .bs-story-description { font-size: .98rem; line-height: 1.5; }

    .bs-theme .bs-gallery { padding-inline: clamp(.5rem, 2vw, 2rem); }
    .bs-theme .bs-gallery-weave { display: grid; justify-items: center; gap: clamp(.4rem, 1.4vw, 1rem); }
    .bs-theme .bs-gallery-row { display: flex; align-items: flex-start; gap: clamp(.4rem, 1.4vw, 1rem); width: 100%; }
    .bs-theme .bs-gallery-row[data-size="1"] { width: 62%; }
    .bs-theme .bs-gallery-row[data-size="2"] { width: 82%; }
    .bs-theme .bs-gallery-item { flex: 1 1 0; min-width: 0; }
    .bs-theme .bs-gallery-item .bs-media { width: 100%; }
    .bs-theme .bs-gallery-item figcaption { padding: .4rem 0; font-size: .85rem; }
    .bs-theme .bs-gallery-zoom { display: block; width: 100%; padding: 0; border: 0; background: none; cursor: zoom-in; }
    .bs-theme .bs-gallery-zoom:focus-visible { outline-color: var(--bs-plum); }

    /* Forms on one pointed sheet. */
    .bs-theme .bs-form { display: grid; gap: 1.1rem; max-width: 30rem; margin-inline: auto; }
    .bs-theme .bs-form .bs-form-submit { justify-self: center; min-width: min(100%, 16rem); }
    .bs-theme .bs-rsvp .bs-interaction-body { max-width: 34rem; margin-inline: auto; padding: clamp(4rem, 15vw, 6rem) clamp(1rem, 5vw, 3rem) 2rem; background: var(--bs-light); color: var(--bs-ink); clip-path: polygon(50% 0, 100% clamp(2.5rem, 10vw, 4.5rem), 100% 100%, 0 100%, 0 clamp(2.5rem, 10vw, 4.5rem)); }
    .bs-theme .bs-attendance legend { width: 100%; text-align: center; }
    .bs-theme .bs-attendance-choices { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .6rem; }
    .bs-theme .bs-attendance-choices button { min-height: 4.5rem; padding: .5rem; border: 1px solid var(--bs-plum); background: transparent; color: var(--bs-plum); font: 600 1.45rem/1 var(--bs-script); cursor: pointer; }
    .bs-theme .bs-attendance-choices button[aria-pressed="true"] { background: var(--bs-plum); color: var(--bs-light); }
    .bs-theme .bs-form-error { color: #8E1F2B; font-weight: 700; }
    .bs-theme .bs-form-success { border: 0; }

    .bs-theme .bs-wishes-feed { max-width: 40rem; margin: 3rem auto 0; }
    .bs-theme .bs-wishes-list li { display: flex; flex-direction: column-reverse; gap: .7rem; padding-block: 1.6rem; }
    .bs-theme .bs-wishes-list li + li { border-top: 1px solid var(--bs-rule); }
    .bs-theme .bs-wishes-list p { font: 500 clamp(1.4rem, 5.4vw, 2rem)/1.22 var(--bs-script); text-wrap: balance; }
    .bs-theme .bs-wish-meta { display: flex; flex-wrap: wrap; justify-content: center; gap: .1rem .9rem; font-size: .88rem; }
    .bs-theme .bs-more-wishes { min-height: 48px; margin-top: 1rem; padding: .6rem 1.4rem; border: 1px solid var(--bs-plum); background: transparent; color: var(--bs-plum); font-weight: 700; cursor: pointer; }

    .bs-theme .bs-gift-list { display: grid; gap: 2.25rem; }
    .bs-theme .bs-gift-account { display: grid; justify-items: center; gap: 1rem; }
    .bs-theme .bs-gift-account + .bs-gift-account { padding-top: 2.25rem; border-top: 1px solid var(--bs-rule); }
    .bs-theme .bs-gift-provider { font-weight: 700; }
    .bs-theme .bs-gift-number { margin: .3rem 0; color: var(--bs-plum); font: 500 clamp(2.3rem, 11.5vw, 4.6rem)/1 var(--bs-script); font-variant-numeric: lining-nums; }
    .bs-theme .bs-gift-account > button { min-height: 48px; padding: .6rem 1.6rem; border: 1px solid var(--bs-plum); background: transparent; color: var(--bs-plum); font-size: .92rem; font-weight: 700; cursor: pointer; }

    .bs-theme .bs-closing { padding-bottom: 0; }
    .bs-theme .bs-closing .bs-section-inner { width: min(100%, 34rem); }
    .bs-theme .bs-closing-copy h2 { font-size: clamp(3rem, 15vw, 6.6rem); line-height: .88; }
    .bs-theme .bs-closing-copy p { max-width: 30rem; margin: 1.5rem auto 0; }
    .bs-theme .bs-closing-image { width: 100%; margin-top: 2.25rem; clip-path: polygon(0 0, 100% 0, 100% 85%, 50% 100%, 0 85%); }
    .bs-theme .bs-closing-text-only { padding-bottom: 4rem; }

    .bs-theme .bs-nav { position: fixed; z-index: 45; bottom: max(12px, env(safe-area-inset-bottom)); left: 50%; width: min(calc(100% - 1.5rem), 850px); transform: translateX(-50%); background: var(--bs-light); box-shadow: 0 0 0 1px var(--bs-thread); color: var(--bs-ink); }
    .bs-theme .bs-nav a[aria-current="location"] { background: var(--bs-plum); color: var(--bs-light); }
    .bs-theme .bs-music { position: fixed; z-index: 46; right: 1rem; bottom: calc(var(--bs-nav-space) + 1rem); display: grid; place-items: center; width: 48px; height: 48px; border: 1px solid var(--bs-thread); border-radius: 50%; background: var(--bs-light); color: var(--bs-plum); cursor: pointer; }

    @media (min-width: 768px) {
      .bs-theme .bs-gift-list { grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr)); }
      .bs-theme .bs-gift-account + .bs-gift-account { padding-top: 0; border-top: 0; }
      .bs-theme .bs-nav li { flex: 1 1 auto; }
      .bs-theme .bs-nav a { padding: .3rem .35rem; }
    }
    @media (max-width: 360px) {
      .bs-theme .bs-nav-label { font-size: .66rem; letter-spacing: -.02em; }
    }
    @media (max-height: 700px) {
      .bs-theme .bs-cover-layout { padding-block: 5.25rem 4rem; }
      .bs-theme .bs-cover-names { font-size: clamp(2.4rem, min(15vw, 11vh), 4.5rem); }
      .bs-theme .bs-cover-recipient { row-gap: .6rem; padding-top: .6rem; }
    }
    @media (prefers-reduced-motion: reduce) {
      .bs-theme *, .bs-theme *::before, .bs-theme *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }
    }
  `}</style>;
}
