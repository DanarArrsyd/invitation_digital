export function ThemeStyles() {
  return <style>{`
    .jk-theme {
      --jk-concrete: #F1F0EA; --jk-light: #FBFAF6; --jk-asphalt: #242A2B;
      --jk-night: #24303A; --jk-lamp: #E6AE4B; --jk-fog: #DEE3E1; --jk-steel: #AAB8BB;
      --jk-muted: #4C5A5B; --jk-gutter: clamp(1.25rem, 5vw, 4.5rem);
      --jk-nav-space: calc(62px + max(12px, env(safe-area-inset-bottom)));
      --jk-script: var(--font-jk-script), Georgia, serif;
      --jk-label: var(--font-jk-label), Arial, sans-serif;
      --jk-body: var(--font-jk-text), Arial, sans-serif;
      background: var(--jk-concrete); color: var(--jk-asphalt); color-scheme: light;
      font-family: var(--jk-body); font-size: 1.0625rem; line-height: 1.58;
      overflow-x: clip; overflow-wrap: anywhere; isolation: isolate;
    }
    .jk-theme *, .jk-theme *::before, .jk-theme *::after { box-sizing: border-box; }
    .jk-theme [hidden] { display: none !important; }
    .jk-theme :is(h1, h2, h3, p, blockquote, figure) { margin: 0; }
    .jk-theme :is(h1, h2, h3) { font-family: var(--jk-label); line-height: 1.08; }
    .jk-theme :is(button, input, textarea, select) { font: inherit; }
    .jk-theme :is(button, a) { -webkit-tap-highlight-color: transparent; }
    .jk-theme :focus-visible { outline: 3px solid var(--jk-night); outline-offset: 4px; }
    .jk-theme a { color: inherit; text-underline-offset: .2em; }
    .jk-theme .jk-gate { min-height: 100svh; }
    .jk-theme .jk-guest-name { font-weight: 700; }
    .jk-theme .jk-content { padding-bottom: var(--jk-nav-space); }
    .jk-theme .jk-media { position: relative; overflow: hidden; background: var(--jk-fog); }
    .jk-theme .jk-media img { object-fit: cover; }
    .jk-theme .jk-image-fallback { display: grid; place-content: center; gap: .5rem; width: 100%; height: 100%; padding: 1rem; text-align: center; color: var(--jk-night); }
    .jk-theme .jk-image-fallback-mark { font: 600 2.4rem/1 var(--jk-label); }
    .jk-theme .jk-image-fallback span:last-child { font-size: .75rem; }
    .jk-theme .jk-event-list, .jk-theme .jk-story-entries, .jk-theme .jk-wishes-list, .jk-theme .jk-gift-list { margin: 0; padding: 0; list-style: none; }
    .jk-theme .jk-text-action { display: inline-flex; align-items: center; gap: .5rem; min-height: 44px; margin-top: .6rem; color: var(--jk-night); font-size: .82rem; font-weight: 700; }
    .jk-theme .jk-calendar-actions { display: flex; flex-wrap: wrap; gap: .6rem; }
    .jk-theme .jk-calendar-actions :is(a, button), .jk-theme .jk-livestream a { display: inline-flex; align-items: center; gap: .5rem; min-height: 48px; padding: .6rem .9rem; border: 1px solid currentColor; background: transparent; color: inherit; text-decoration: none; font-size: .82rem; font-weight: 700; cursor: pointer; }
    .jk-theme .jk-dress-description { max-width: 45rem; }
    .jk-theme .jk-dress-group h3 { margin-bottom: .5rem; font-size: 1.1rem; }
    .jk-theme .jk-livestream ul { margin: 0; padding: 0; list-style: none; }
    .jk-theme .jk-livestream li + li { margin-top: .75rem; }
    .jk-theme .jk-interaction-intro { max-width: 34rem; }
    .jk-theme .jk-form { display: grid; gap: 1rem; max-width: 37rem; }
    .jk-theme .jk-form-field { display: grid; gap: .45rem; font-size: .8rem; font-weight: 700; }
    .jk-theme .jk-form-field textarea { min-height: 8rem; resize: vertical; }
    .jk-theme .jk-form-recipient { display: grid; gap: .3rem; padding: .9rem 0; border-block: 1px solid currentColor; }
    .jk-theme .jk-form-recipient span { font-size: .78rem; }
    .jk-theme .jk-attendance { margin: 0; padding: 0; border: 0; }
    .jk-theme .jk-attendance legend { margin-bottom: .5rem; font-size: .8rem; font-weight: 700; }
    .jk-theme .jk-form-success { padding: 1.5rem; border: 1px solid currentColor; font-weight: 650; }
    .jk-theme .jk-wish-meta { display: flex; flex-wrap: wrap; justify-content: space-between; gap: .5rem; font-size: .76rem; }
    .jk-theme .jk-wishes-empty { opacity: .85; }
    .jk-theme .jk-more-wishes { min-height: 48px; margin-top: 1rem; border: 1px solid currentColor; padding: .6rem 1rem; background: transparent; color: inherit; cursor: pointer; }
    .jk-theme .jk-wish-confirmation { display: block; margin-top: .5rem; font: italic 400 1.5rem var(--jk-script); }
    .jk-theme .jk-gift-provider { font-size: .75rem; font-weight: 700; text-transform: uppercase; letter-spacing: .1em; }
    .jk-theme .jk-gift-owner { font-size: .85rem; }
    .jk-theme .jk-gift-copy-status { color: var(--jk-night); font-size: .76rem; }
    .jk-theme .jk-gift-copy-status:empty { display: none; }
    .jk-theme .jk-nav ul { display: flex; overflow-x: auto; scrollbar-width: none; scroll-snap-type: x mandatory; margin: 0; padding: 3px; list-style: none; }
    .jk-theme .jk-nav ul::-webkit-scrollbar { display: none; }
    .jk-theme .jk-nav li { flex: 1 0 calc(100% / 5.4); min-width: 0; scroll-snap-align: center; }
    .jk-theme .jk-nav a { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: .1rem; min-height: 52px; padding: .2rem .1rem; color: inherit; font-size: .68rem; line-height: 1.1; font-weight: 700; text-decoration: none; }
    .jk-theme .jk-nav-icon { width: clamp(18px, 5.2vw, 22px); height: clamp(18px, 5.2vw, 22px); flex: none; }
    .jk-theme .jk-nav-label { white-space: nowrap; }
    .jk-theme .jk-lightbox { width: 100vw; max-width: 100vw; height: 100svh; max-height: 100svh; margin: 0; padding: 0; border: 0; background: transparent; color: white; }
    .jk-theme .jk-lightbox::backdrop { background: rgba(20, 27, 31, .96); }
    .jk-theme .jk-lightbox-body { display: flex; flex-direction: column; height: 100%; padding: max(1rem, env(safe-area-inset-top)) var(--jk-gutter) max(1rem, env(safe-area-inset-bottom)); pointer-events: none; }
    .jk-theme .jk-lightbox-frame { position: relative; flex: 1; min-height: 0; }
    .jk-theme .jk-lightbox-frame > * { position: absolute; inset: 0; background: transparent; }
    .jk-theme .jk-lightbox-frame img { object-fit: contain; }
    .jk-theme .jk-lightbox-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .75rem; padding-top: 1rem; pointer-events: auto; }
    .jk-theme .jk-lightbox-caption { margin: 0; font-size: .82rem; }
    .jk-theme .jk-lightbox-btn { min-width: 44px; min-height: 44px; padding: .5rem; border: 1px solid white; background: transparent; color: white; cursor: pointer; }
    /* One route runs from the cover to the last stop; every chapter is a stop on it. */
    .jk-theme { --jk-line-x: clamp(1.5rem, 6vw, 5rem); --jk-line: 6px; --jk-indent: calc(var(--jk-line-x) + clamp(1.6rem, 5vw, 5rem)); }
    .jk-theme .jk-script { font-family: var(--jk-label); font-weight: 600; letter-spacing: -.055em; }

    .jk-theme .jk-cover { position: fixed; inset: 0; z-index: 50; overflow-y: auto; overflow-x: clip; background: var(--jk-night); color: var(--jk-light); transition: clip-path .6s ease, visibility 0s .6s; clip-path: inset(0); }
    .jk-theme .jk-gate[data-opened="true"] .jk-cover { visibility: hidden; pointer-events: none; clip-path: inset(0 0 100% 0); }
    .jk-theme .jk-cover-frame { display: grid; min-height: 100svh; }
    .jk-theme .jk-cover-layout { display: grid; grid-template-rows: auto auto minmax(7rem, 1fr) auto auto; width: min(100%, 46rem); min-width: 0; margin-inline: auto; padding: clamp(4.5rem, 10vh, 7rem) clamp(1.5rem, 6vw, 3rem) clamp(1.25rem, 3vh, 2.5rem); }
    .jk-theme .jk-cover-label { color: var(--jk-steel); font-size: 1rem; }
    .jk-theme .jk-cover-names { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: end; gap: 1.25rem; padding-top: 1.25rem; font-size: clamp(1.9rem, 10.5vw, 4.6rem); font-weight: 600; letter-spacing: -.06em; line-height: .95; overflow-wrap: anywhere; }
    .jk-theme .jk-cover-names[data-count="1"] { grid-template-columns: minmax(0, 1fr); font-size: clamp(2.4rem, 12vw, 5rem); }
    .jk-theme .jk-cover-names > span:last-child:not(:first-child) { text-align: right; }
    .jk-theme .jk-cover-route { width: 100%; height: 0; min-height: calc(100% - 1rem); margin-top: 1rem; overflow: visible; }
    .jk-theme .jk-cover-route path { fill: none; stroke-width: 8px; vector-effect: non-scaling-stroke; }
    .jk-theme .jk-route-lamp { stroke: var(--jk-lamp); }
    .jk-theme .jk-route-steel { stroke: var(--jk-steel); }
    .jk-theme .jk-cover-stop { justify-self: center; padding: .7rem 1.4rem; border: 6px solid var(--jk-light); border-radius: 3rem; background: var(--jk-night); font-size: clamp(1.1rem, 5vw, 1.6rem); font-weight: 600; letter-spacing: -.02em; text-align: center; }
    .jk-theme .jk-cover-recipient { display: grid; justify-items: center; gap: 1rem; padding-top: clamp(1.25rem, 4vh, 2.5rem); text-align: center; }
    .jk-theme .jk-cover-recipient p:first-child { color: var(--jk-steel); font-size: .9rem; }
    .jk-theme .jk-guest-name { font-size: 1.15rem; font-weight: 600; }
    .jk-theme :is(.jk-action, .jk-form-submit) { width: 100%; min-height: 54px; padding: .7rem 1.5rem; border: 0; border-radius: 3rem; background: var(--jk-lamp); color: var(--jk-asphalt); font-size: 1rem; font-weight: 700; cursor: pointer; }
    .jk-theme :is(.jk-action, .jk-form-submit):hover:not(:disabled) { background: var(--jk-asphalt); color: var(--jk-light); }
    .jk-theme .jk-action:hover { background: var(--jk-light); color: var(--jk-asphalt); }
    .jk-theme .jk-form-submit:disabled { opacity: .6; cursor: default; }

    .jk-theme .jk-section { position: relative; padding: clamp(2.75rem, 7vw, 6rem) var(--jk-gutter) clamp(2.75rem, 7vw, 6rem) var(--jk-indent); }
    .jk-theme :is(.jk-section, .jk-quote)::before { content: ""; position: absolute; z-index: 1; top: 0; bottom: 0; left: calc(var(--jk-line-x) - var(--jk-line) / 2); width: var(--jk-line); background: var(--jk-lamp); }
    .jk-theme .jk-section-inner { width: 100%; max-width: 72rem; }
    .jk-theme .jk-surface-concrete { background: var(--jk-concrete); }
    .jk-theme .jk-surface-light { background: var(--jk-light); }
    .jk-theme .jk-surface-fog { background: var(--jk-fog); }
    .jk-theme .jk-surface-night { background: var(--jk-night); color: var(--jk-light); }

    /* Station sign, with its stop drawn on the route. */
    .jk-theme .jk-section-heading { position: relative; margin-bottom: clamp(1.75rem, 4vw, 3rem); }
    .jk-theme .jk-section-heading::before, .jk-theme :is(.jk-story-entry, .jk-event-time, .jk-wishes-list li)::before { content: ""; position: absolute; z-index: 2; left: calc(var(--jk-line-x) - var(--jk-indent)); border-radius: 50%; background: var(--jk-light); transform: translateX(-50%); }
    .jk-theme .jk-section-heading::before { top: .35rem; width: 2rem; height: 2rem; border: 6px solid var(--jk-asphalt); }
    .jk-theme .jk-surface-night .jk-section-heading::before { border-color: var(--jk-lamp); background: var(--jk-night); }
    .jk-theme .jk-section-heading h2 { width: fit-content; padding: .3em .55em .35em; border-radius: .18em; background: var(--jk-night); color: var(--jk-light); font-size: clamp(1.6rem, 6.6vw, 3rem); font-weight: 600; letter-spacing: -.045em; }
    .jk-theme .jk-surface-night .jk-section-heading h2 { background: var(--jk-lamp); color: var(--jk-asphalt); }
    .jk-theme .jk-section-intro { max-width: 32rem; margin-top: .9rem; }

    .jk-theme .jk-hero { padding-top: clamp(2.5rem, 7vw, 5rem); padding-right: 0; }
    .jk-theme .jk-hero .jk-section-inner { max-width: none; }
    .jk-theme .jk-hero-copy { position: relative; padding-right: var(--jk-gutter); }
    .jk-theme .jk-hero-copy h2 { font-size: clamp(2.8rem, 13.5vw, 7.5rem); line-height: .93; }
    .jk-theme .jk-hero-image { width: 100%; margin-top: 1.75rem; border-radius: 1.25rem 0 0 1.25rem; }
    .jk-theme .jk-hero-message { max-width: 34rem; padding: 1.5rem var(--jk-gutter) 0 0; font: 400 clamp(1.15rem, 2vw, 1.4rem)/1.5 var(--jk-script); }

    /* People: portraits as interchanges, the second one off a branch. */
    .jk-theme .jk-people { display: grid; gap: clamp(1.75rem, 5vw, 3.5rem); }
    .jk-theme .jk-person { position: relative; display: grid; grid-template-columns: minmax(0, 44%) minmax(0, 1fr); align-items: center; gap: clamp(1rem, 4vw, 3rem); }
    .jk-theme .jk-person-text-only { grid-template-columns: minmax(0, 1fr); }
    .jk-theme .jk-person-portrait { width: 100%; max-width: 24rem; border: 6px solid var(--jk-asphalt); border-radius: 50%; }
    .jk-theme .jk-person::before { content: ""; position: absolute; left: calc(var(--jk-line-x) - var(--jk-indent)); top: calc(50% - 3px); width: calc(var(--jk-indent) - var(--jk-line-x)); height: 6px; background: var(--jk-lamp); }
    .jk-theme .jk-person:nth-child(even) .jk-person-portrait { order: 2; border-color: var(--jk-steel); }
    .jk-theme .jk-person:nth-child(even):not(.jk-person-text-only) { grid-template-columns: minmax(0, 1fr) minmax(0, 44%); }
    .jk-theme .jk-person:nth-child(even):not(.jk-person-text-only)::before { top: auto; bottom: -.75rem; width: calc(78% + var(--jk-indent) - var(--jk-line-x)); height: 50%; border: solid var(--jk-steel); border-width: 0 6px 6px 0; border-radius: 0 0 2rem 0; background: none; }
    .jk-theme .jk-person-copy { position: relative; font-size: .98rem; line-height: 1.45; }
    .jk-theme .jk-person-copy h3 { font-size: clamp(1.45rem, 6vw, 3.2rem); line-height: 1; }
    .jk-theme .jk-parents { margin-top: .7rem; }
    .jk-theme .jk-parents p:first-child { color: var(--jk-muted); }
    .jk-theme .jk-instagram { min-height: 44px; }

    /* Timetable: a date sign, then departures by time. */
    .jk-theme .jk-event { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); padding-bottom: 1.9rem; }
    .jk-theme .jk-event-time::before { top: clamp(1rem, 5.5vw, 2.4rem); width: 1rem; height: 1rem; border: 4px solid var(--jk-asphalt); }
    .jk-theme .jk-event-date { margin-bottom: 1.1rem; padding-bottom: .5rem; border-bottom: 3px solid var(--jk-asphalt); font-weight: 600; }
    .jk-theme .jk-event-time { position: relative; font-size: 1rem; color: var(--jk-muted); font-variant-numeric: tabular-nums; }
    .jk-theme .jk-event-time strong { display: block; color: var(--jk-asphalt); font-size: clamp(3.4rem, 17vw, 6.5rem); font-weight: 600; letter-spacing: -.07em; line-height: .95; }
    .jk-theme .jk-event-place { margin-top: .6rem; }
    .jk-theme .jk-event-place h3 { margin-bottom: .25rem; font-size: 1.45rem; font-weight: 600; letter-spacing: -.035em; }
    .jk-theme .jk-event-venue { font-weight: 600; }
    .jk-theme .jk-event-address { color: var(--jk-muted); }

    /* Departure board. */
    .jk-theme .jk-countdown { background: var(--jk-asphalt); color: var(--jk-light); }
    .jk-theme .jk-countdown .jk-section-heading::before { border-color: var(--jk-lamp); background: var(--jk-asphalt); }
    .jk-theme .jk-countdown .jk-section-heading h2 { background: var(--jk-lamp); color: var(--jk-asphalt); }
    .jk-theme .jk-countdown-units { display: grid; gap: .6rem; margin: 0 0 1.75rem; }
    .jk-theme .jk-countdown-units div { display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding-bottom: .6rem; border-bottom: 1px solid rgb(170 184 187 / .35); }
    .jk-theme .jk-countdown-units dt { font-size: 1.15rem; font-weight: 600; }
    .jk-theme .jk-countdown-units dd { display: flex; gap: .25rem; margin: 0; }
    .jk-theme .jk-countdown-units dd span { display: grid; place-items: center; width: clamp(2.3rem, 11vw, 4.2rem); height: clamp(3.1rem, 15vw, 5.6rem); border-radius: .35rem; background: linear-gradient(#11181d 0 49%, #000 49% 51%, #1a2329 51%); color: var(--jk-lamp); font-size: clamp(2rem, 10vw, 3.8rem); font-weight: 600; font-variant-numeric: tabular-nums; }

    /* Dress palette as line colours. */
    .jk-theme .jk-dress-groups { display: grid; gap: 1.5rem; margin-top: 1.5rem; }
    .jk-theme .jk-dress-group ul { display: grid; gap: .5rem; margin: 0 calc(var(--jk-gutter) * -1) 0 0; padding: 0; list-style: none; }
    .jk-theme .jk-dress-swatch { display: block; height: 1.9rem; border-radius: 1rem 0 0 1rem; box-shadow: inset 0 0 0 1px rgb(36 42 43 / .2); }
    .jk-theme .jk-dress-group li:nth-child(even) { margin-left: 18%; }
    .jk-theme .jk-dress-group li:nth-child(3n) { margin-left: 36%; }

    .jk-theme .jk-story-entry { position: relative; padding-bottom: 2.5rem; }
    .jk-theme .jk-story-entry:last-child { padding-bottom: 0; }
    .jk-theme .jk-story-entry::before { top: .5rem; width: 1.25rem; height: 1.25rem; border: 4px solid var(--jk-asphalt); }
    .jk-theme .jk-story-entry { display: flex; flex-direction: column-reverse; gap: 1rem; }
    .jk-theme .jk-story-date { color: var(--jk-muted); font-size: 1.05rem; font-weight: 600; }
    .jk-theme .jk-story-copy h3 { margin: .1rem 0 .5rem; font-size: clamp(1.5rem, 5vw, 2.4rem); font-weight: 600; letter-spacing: -.045em; }
    .jk-theme .jk-story-description { max-width: 36rem; font-family: var(--jk-script); font-size: 1.1rem; }
    .jk-theme .jk-story-entry .jk-media { width: calc(100% + var(--jk-gutter)); border-radius: 1.25rem 0 0 1.25rem; }

    .jk-theme .jk-gallery { background: var(--jk-night); color: var(--jk-light); }
    .jk-theme .jk-gallery .jk-section-heading::before { border-color: var(--jk-lamp); background: var(--jk-night); }
    .jk-theme .jk-gallery .jk-section-heading h2 { background: var(--jk-lamp); color: var(--jk-asphalt); }
    .jk-theme .jk-gallery-rows { display: grid; gap: .75rem; }
    .jk-theme .jk-gallery-row { display: flex; align-items: flex-start; gap: .75rem; margin-right: calc(var(--jk-gutter) * -1); padding-right: var(--jk-gutter); overflow-x: auto; scroll-snap-type: x proximity; scrollbar-width: thin; scrollbar-color: var(--jk-steel) transparent; }
    .jk-theme .jk-gallery-item { flex: none; width: min-content; scroll-snap-align: start; }
    .jk-theme .jk-gallery-item .jk-media { width: auto; height: clamp(13rem, 58vw, 22rem); border-radius: 1.1rem; }
    .jk-theme .jk-gallery-row + .jk-gallery-row .jk-media { height: clamp(10rem, 44vw, 17rem); }
    .jk-theme .jk-gallery-item figcaption { padding: .5rem 0; font-size: .85rem; }
    .jk-theme .jk-gallery-zoom { display: block; padding: 0; border: 0; background: none; cursor: zoom-in; }
    .jk-theme .jk-gallery-zoom:focus-visible { outline-color: var(--jk-lamp); outline-offset: -3px; }

    .jk-theme .jk-quote { position: relative; padding: clamp(3rem, 9vw, 7rem) var(--jk-gutter) clamp(3rem, 9vw, 7rem) var(--jk-indent); background: var(--jk-lamp); color: var(--jk-asphalt); }
    .jk-theme .jk-quote::before { background: var(--jk-asphalt); }
    .jk-theme .jk-quote blockquote { max-width: 52rem; font: 400 clamp(1.5rem, 6vw, 3rem)/1.3 var(--jk-script); }

    /* RSVP as a boarding pass with a tear-off end. */
    .jk-theme .jk-rsvp .jk-interaction-body { max-width: 34rem; border-radius: 1.25rem; background: var(--jk-light); color: var(--jk-asphalt); }
    .jk-theme .jk-rsvp .jk-form { max-width: none; gap: 1.25rem; padding: 1.4rem 1.25rem; }
    .jk-theme .jk-form-field :is(input, textarea) { width: 100%; min-height: 50px; padding: .8rem 1rem; border: 1px solid var(--jk-muted); border-radius: .6rem; background: var(--jk-light); color: var(--jk-asphalt); font-size: 1rem; font-weight: 400; }
    .jk-theme .jk-rsvp .jk-form-recipient { border: 0; padding: 0; }
    .jk-theme .jk-rsvp .jk-form-recipient strong { font-size: 1.5rem; letter-spacing: -.035em; line-height: 1.15; }
    .jk-theme .jk-attendance { position: relative; padding-top: 1.4rem; border-top: 3px dashed var(--jk-steel); }
    .jk-theme .jk-attendance::before, .jk-theme .jk-attendance::after { content: ""; position: absolute; top: -.85rem; width: 1.6rem; height: 1.6rem; border-radius: 50%; background: var(--jk-night); }
    .jk-theme .jk-attendance::before { left: -2.05rem; }
    .jk-theme .jk-attendance::after { right: -2.05rem; }
    .jk-theme .jk-attendance legend { float: left; width: 100%; }
    .jk-theme .jk-attendance-choices { clear: both; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); border: 2px solid var(--jk-asphalt); border-radius: 3rem; overflow: hidden; }
    .jk-theme .jk-attendance-choices button { min-height: 52px; padding: .5rem; border: 0; background: transparent; color: inherit; font-weight: 600; cursor: pointer; }
    .jk-theme .jk-attendance-choices button:focus-visible { outline-offset: -6px; }
    .jk-theme .jk-attendance-choices button[aria-pressed="true"] { background: var(--jk-asphalt); color: var(--jk-light); }
    .jk-theme .jk-form-error { color: #8E2A1E; font-weight: 700; }
    .jk-theme .jk-rsvp .jk-form-success { border: 0; }

    .jk-theme .jk-wishes-feed { margin-top: 2.75rem; }
    .jk-theme .jk-wishes-list li { position: relative; padding-bottom: 1.6rem; }
    .jk-theme .jk-wishes-list li::before { top: .4rem; width: 1rem; height: 1rem; border: 4px solid var(--jk-asphalt); }
    .jk-theme .jk-wishes-list p { margin-top: .4rem; font-family: var(--jk-script); font-size: 1.15rem; }
    .jk-theme .jk-more-wishes { border-radius: 3rem; }

    /* Accounts as travel cards. */
    .jk-theme .jk-gift-list { display: grid; gap: 1rem; }
    .jk-theme .jk-gift-account { display: grid; align-content: space-between; gap: 1.5rem; max-width: 26rem; min-height: 13.5rem; padding: 1.25rem 1.35rem; border-radius: 1.1rem; background: var(--jk-night); color: var(--jk-light); }
    .jk-theme .jk-gift-account:nth-child(even) { background: var(--jk-steel); color: var(--jk-asphalt); }
    .jk-theme .jk-gift-number { margin: 1.1rem 0 .3rem; font-size: clamp(1.5rem, 7vw, 2.1rem); font-weight: 600; letter-spacing: -.02em; line-height: 1.1; font-variant-numeric: tabular-nums; }
    .jk-theme .jk-gift-account > button { justify-self: start; min-height: 46px; padding: .5rem 1.2rem; border: 2px solid currentColor; border-radius: 3rem; background: transparent; color: inherit; font-size: .9rem; font-weight: 600; cursor: pointer; }
    .jk-theme .jk-gift-account .jk-gift-copy-status { color: inherit; }

    /* Last stop. */
    .jk-theme .jk-closing { padding-bottom: clamp(4rem, 9vw, 7rem); }
    .jk-theme .jk-closing::before { bottom: auto; height: clamp(4rem, 9vw, 7rem); }
    .jk-theme .jk-closing::after { content: ""; position: absolute; z-index: 2; left: var(--jk-line-x); top: clamp(3rem, 8vw, 6rem); width: 2.5rem; height: 2.5rem; border: 7px solid var(--jk-lamp); border-radius: 50%; background: var(--jk-night); transform: translateX(-50%); }
    .jk-theme .jk-closing-copy h2 { font-size: clamp(2.6rem, 12vw, 6.5rem); line-height: .95; }
    .jk-theme .jk-closing-copy p { max-width: 34rem; margin-top: 1.25rem; font-family: var(--jk-script); font-size: 1.15rem; }
    .jk-theme .jk-closing-image { width: min(100%, 22rem); margin-top: 2rem; border: 6px solid var(--jk-lamp); border-radius: 50%; }

    .jk-theme .jk-nav { position: fixed; z-index: 45; bottom: max(12px, env(safe-area-inset-bottom)); left: 50%; width: min(calc(100% - 1.5rem), 850px); transform: translateX(-50%); overflow: hidden; border-radius: 2rem; background: var(--jk-asphalt); color: var(--jk-light); }
    .jk-theme .jk-nav a[aria-current="location"] { border-radius: 1.8rem; background: var(--jk-lamp); color: var(--jk-asphalt); }
    .jk-theme .jk-music { position: fixed; z-index: 46; right: 1rem; bottom: calc(var(--jk-nav-space) + 1rem); display: grid; place-items: center; width: 48px; height: 48px; border: 0; border-radius: 50%; background: var(--jk-lamp); color: var(--jk-asphalt); cursor: pointer; }

    @media (min-width: 768px) {
      .jk-theme .jk-hero .jk-section-inner { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); grid-template-rows: 1fr auto; column-gap: 3rem; }
      .jk-theme .jk-hero-text-only .jk-section-inner { display: block; }
      .jk-theme .jk-hero-copy { padding-right: 0; }
      .jk-theme .jk-hero-image { grid-column: 2; grid-row: 1 / 3; margin-top: 0; }
      .jk-theme .jk-hero-message { align-self: end; padding: 0; }
      .jk-theme .jk-person { grid-template-columns: 18rem minmax(0, 1fr); }
      .jk-theme .jk-person:nth-child(even):not(.jk-person-text-only) { grid-template-columns: minmax(0, 1fr) 18rem; text-align: right; }
      .jk-theme .jk-person:nth-child(even):not(.jk-person-text-only)::before { width: calc(100% - 9rem + var(--jk-indent) - var(--jk-line-x)); }
      .jk-theme .jk-event { grid-template-columns: 17rem minmax(0, 1fr); column-gap: 2rem; }
      .jk-theme .jk-event-date { grid-column: 1 / -1; }
      .jk-theme .jk-story-entry { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 2.5rem; }
      .jk-theme .jk-story-copy { grid-column: 1; grid-row: 1; }
      .jk-theme .jk-story-entry .jk-media { grid-column: 2; }
      .jk-theme .jk-countdown-units { max-width: 34rem; }
      .jk-theme .jk-gift-list { grid-template-columns: repeat(auto-fit, minmax(20rem, 26rem)); }
      .jk-theme .jk-closing .jk-section-inner { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 3rem; }
      .jk-theme .jk-closing-image { width: 24rem; margin-top: 0; }
      .jk-theme .jk-nav li { flex: 1 1 auto; }
      .jk-theme .jk-nav a { padding: .3rem .35rem; }
    }
    @media (max-width: 360px) {
      .jk-theme .jk-nav-label { font-size: .66rem; letter-spacing: -.02em; }
    }
    @media (max-height: 700px) {
      .jk-theme .jk-cover-layout { grid-template-rows: auto auto minmax(4.5rem, 1fr) auto auto; padding-top: 1.5rem; }
      .jk-theme .jk-cover-recipient { row-gap: .6rem; padding-top: .9rem; }
      .jk-theme .jk-cover-stop { padding-block: .4rem; }
    }
    @media (prefers-reduced-motion: reduce) {
      .jk-theme *, .jk-theme *::before, .jk-theme *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }
    }
  `}</style>;
}
