# UPFOREX Horizon — Cinematic Edition

The approved Horizon Globe homepage, with the PRISM logo entrance integrated into it.

## Open the finished page

1. Extract the ZIP completely.
2. Open `UPFOREX_HORIZON_CINEMATIC/START_HERE.html` in a modern browser.
3. The first visit in a tab plays the short cinematic entrance. Use the circular replay control next to Pause Motion to show it again.

`START_HERE.html` contains the complete CSS, JavaScript, images and symbol font in one file. It needs no npm installation, CDN, account or API key. Its normal navigation links still lead to the existing external UPFOREX pages.

For editing and integration, work with `index.html`, the separate styles/scripts and `assets/`. Keep that folder structure intact. A local static server such as an editor's preview server can be used if a browser restricts local HTML files.

## The integrated entrance

- The actual UPFOREX logo appears over PRISM's blue and emerald ribbons.
- The logo glides into the real header logo position. Total entrance duration is approximately 1.7 seconds.
- The original Horizon hero animations begin during the final glide, at approximately 1.12 seconds.
- The original Globe banner, page sections and mouse effects continue after the transition.
- Skip Intro or Escape dismisses the entrance. Tab stays inside the introduction while it is open.
- The intro normally plays once per tab session. Deep links and an already-scrolled page bypass it.
- Reduced-motion preferences and Pause Motion are respected. The decorative canvas stops after the entrance.
- Resizing or leaving the active document ends the overlay cleanly. A 2.25-second watchdog prevents the overlay from locking the page if an animation fails.

## What was preserved

The original header and black footer markup, all 153 link destinations, all 25 original image/vector assets, and the six original runtime files are retained. The original 11 main sections remain in their original order: hero, ticker, market gallery, accounts, platforms, Market Studio, toolkit/learning, blogs, green reviews, partnership and final CTA.

Two whitespace-only corrections separate words in the Accounts and Reviews headings when their desktop line breaks are hidden on smaller screens. A small licensed symbol font fixes missing arrow/icon glyphs without changing the normal text font.

## File map

| File | Purpose |
|---|---|
| `START_HERE.html` | Complete single-file presentation build; easiest file to open |
| `index.html` | Editable modular homepage |
| `cinematic.js` / `cinematic.css` | Isolated PRISM entrance, logo docking, cleanup and replay control |
| `ui-refinements.css` | Local fallback for decorative Unicode glyphs |
| `app.js` | Original menus, pointer effects, review carousel, chart and motion control |
| `styles.css`, `premiere.css`, `footer.css` | Original approved responsive design |
| `text-reveal.js` / `text-reveal.css` | Original viewport-triggered text reveals |
| `assets/` | Original assets plus the bundled symbol font |
| `LICENSE_SYMBOLS.txt` | Symbol font copyright and license notices |
| `ANGULAR_INTEGRATION.md` | Guidance for porting this frontend into the existing Angular application |
| `CINEMATIC_TEST_RESULTS.json` | Checks completed for this integrated edition and their limits |
| `reference/historical-tests/` | Earlier Horizon test reports, retained as historical context |

## Checks completed for this edition

The exact modular code and the single-file build were opened through a local preview in the available Chromium browser. Checks covered the entrance, docking frame, normal completion, replay, Skip, Escape, keyboard focus, Pause/Resume, cleanup during resizing, same-tab repeat visits and deep-link behavior. Representative 360px, 390px, 768px and desktop viewports were checked, with the smaller sizes rendered in correctly sized preview frames.

All six markets and four chart periods were exercised (24 combinations), along with candle keyboard inspection, mobile/tablet navigation, desktop dropdown disclosure, hero pointer responses, review navigation, text reveals, original link preservation and asset integrity. The final standalone browser run showed no application console errors and no failed loaded images.

Reduced-motion, unavailable Web Animations and unavailable application-script code paths were checked with isolated QA fixtures. The reduced-motion fixture exercises the JavaScript preference path; it is not a claim of testing every operating system's accessibility setting. Safari, Firefox and physical devices were not tested in this environment.

## Integration status

This is a complete standalone frontend presentation, not an applied change to the live Angular repository. The current chart/ticker values are illustrative; article and review content remains the supplied source snapshot. External registration, sign-in, download and article destinations are preserved, not reimplemented here. The page keeps `noindex,nofollow` for preview use.

Use the supplied Angular notes when connecting the design to the production router, translations and application services. Keep the existing approved legal copy and its review process when publishing.
