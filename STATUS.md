# Status

**Phase:** Stable — maintenance only
**Last updated:** 2026-12-09
**Live:** https://ryan-little.com
**Repo:** ryan-little/ryan-little.com

## Current State

Fully deployed and stable. Three.js globe, SPA router, satellite transitions, shooting star minigame, three content pages (About, Portfolio, Trees), and a page per portfolio project. Full audit done 2026-04-04 (48 issues fixed). Initial blocking JS ~12KB gzipped (code-split 2026-06-11); Three.js chunk (~134KB gzipped) loads async behind the spinner. Separate `/earth` ambient screensaver page (real-time-rotation globe, own Vite entry) — expanded 2026-06-17.

## Recent Work (2026-12-09, layout pass and project pages)

Page organization redone from screenshots at desktop, tablet, and phone widths, and every portfolio project now has its own URL. Ryan's four calls are in the vault's Decisions note.

- **A page per project.** `/portfolio/<slug>` for each of the ten items with a `slug` in `content.json` (for example `/portfolio/eaton-fire`): full description, links, and every image except a logo in a lightbox gallery, with Back to Portfolio. The build writes `dist/portfolio/<slug>.html` with its own title, description, canonical, and OG tags, plus `portfolio/index.html` and a generated `sitemap.xml` (14 URLs; the static `public/sitemap.xml` is gone). The Writing card has no page
- **Portfolio is a two-column grid** (one column on phones) of cards with a 16:9 thumbnail, the title, a one-line `summary`, and View project. Items with no image show their section icon. Desktop page height went from 5,271px to about 2,900px, phone from 7,608px to about 4,600px
- **Summaries are drafts.** The ten `summary` lines were written by Claude from the existing descriptions and are Ryan's to rewrite; each is also that page's meta description
- **Router:** routes are strings (`about`, `portfolio/eaton-fire`); history entries carry `{ route, prev }`; Back goes up one level. Portfolio and project pages swap with a fade and no satellite, and Portfolio keeps its scroll position
- **Inside a card, the title, text, and buttons are left-aligned**; page titles and section headings stay centered; Trees cards stay centered
- **About:** two columns with matched 4:3 photos (Background, Professional), then Currently Studying beside Outside of Work, then Skills as a full-width row of three labeled chip groups. The Greenland image is a new 4:3 crop of the data footprint (`wateringreenland-crop.webp`); the old file was 40% nodata black on the right
- **Trees:** two-column gallery, each photo in a 4:5 frame, facts as a label and value list, photos enlargeable. The portrait photos were 1.26 viewports tall on desktop before; the page went from 3,851px to about 2,200px
- **One card skin and one button** (`.card`, `.btn`) with shared spacing and type tokens in `global.css`; `pages.css` rewritten around them. Every page title now starts at the same height (the header satellite sits in a fixed-height slot), wide icons render at full height, button arrows are sprite icons (Inter's latin subset has no arrow glyphs), captions are one size, and long subtitles wrap balanced
- **Thumbnails:** small copies (mostly 840px wide) in `public/images/thumbs/` for grid cards and tree photos (about 1.2MB in place of 3.0MB of full images on those two pages); images carry `width` and `height` in `content.json`
- **Content page animations are opacity only**; the scale and slide on the header, portrait, and cards and the bouncing back arrow are gone
- **Phone nav buttons:** fixed label width so the three icons line up
- **Review pass (2026-12-10):** a click on a new page works as soon as it is rendered (only the second click of a double-click is dropped), and a page fading to the globe ignores clicks; the back button on a project page sits on the text column's left edge; card titles are balanced; About photo pairs stay level when one caption wraps; the farmland image has its white export border trimmed (`classifyingfarmland-trim.webp`); `esc()` also escapes double quotes
- **About text (2026-12-10):** Currently Studying says Penn State only, with the certificate earned and the M.S. in progress; Outside of Work is one interests line plus the opportunities line; the GPA is off the Background card
- **Verified:** a headless-browser navigation test (32 checks: history, deep links, scroll restore, lightbox, rapid clicks) and a production build with ten project pages and a 14-URL sitemap

## Recent Work (2026-12-09)

Full-site audit, then the bug and stale-content tiers fixed. Verified against a production build in the browser.

- **Deep links return 200.** The build now writes `about.html`, `portfolio.html`, and `trees.html` with per-route title, description, canonical, and OG tags (`scripts/route-pages-plugin.js`; routes and titles shared through `src/pages/routes.js`). Before, `/about` reached the page through `404.html` with a 404 status and the homepage's metadata. `404.html` stays as the fallback
- **Phones:** portfolio cards overflowed a 360px screen (grid minimum was a fixed 320px inside a 328px column); the minimum is now `min(320px, 100%)`
- **Portrait tablets:** the About satellite's orbit sits behind the Earth below a ~0.77 aspect ratio, and the button nav only showed under 600px, so About had no way in at 768×1024. The buttons now also show at `max-aspect-ratio: 4/5`; orbit labels stay hidden only under 600px
- **Satellites:** the raycaster ignores `visible`, so occluded or faded satellites were still clickable; hits are now filtered. Clicks on buttons, links, the page, or the lightbox no longer reach the scene
- **Back/Forward mid-animation:** pressing Back during the fly-out left the globe with no satellites. Transitions carry a sequence number and a superseded one stops; `cancelSatelliteTransitions()` restores sprite state
- **Lightbox** is removed on Back (it lives on `document.body`, outside the page container)
- **Sun position** uses the Astronomical Almanac low-precision formulae in continuous UTC with the equation of time (`src/globe/astro.js`). The old version used the local day of year and no equation of time, up to ~4° of longitude off in November
- **Moon position** comes from a low-precision lunar ephemeris. The old version rotated the sun direction by mean phase around the ecliptic pole, so declination and timing were wrong. Checked against four 2026 eclipses (sun-moon separation within ~1° of 0 or 180)
- **`/earth` 8K textures** now need a mouse or trackpad primary pointer as well as `maxTextureSize >= 8192`; recent phones pass the size check and three 8K textures can get a mobile tab killed
- **Content:** Professional card reflects the November 2026 move to quality assurance (final reviewer, subcontractor milestone reviews, feedback to close to 100 technicians); head metadata says QA; Currently Studying lists one current course; the CTA says LinkedIn only, since the site has no email link
- **Two portfolio cards added** at the top of GIS Projects (Ryan's call, 2026-12-09): the Seasonal Smoke Burden Dashboard (Tableau Public link and a rendered image of the dashboard) and the Eaton Fire terrain and structure loss study (no image yet). Copy drafted from the Master Resume entries
- **Two portfolio cards removed** (Ryan's call, 2026-12-09): PicSplitter and the UCSB campus sign GPS collection, along with its two images
- **Git history rewritten** (Ryan's call, 2026-12-09). Commit SHAs from before this date changed, so SHAs quoted in older notes no longer resolve
- **Share card** redrawn as `og-default.jpg` (132KB, was a 680KB PNG) with the current tagline and domain
- **Ports:** dev 8500, preview 8501, both `strictPort`, no auto-open. Port 3000 collided with another project in the vault's port registry

## Recent Work (2026-10-16)

Content re-audited against The Atlas, a performance pass, and a CSP tightening. No visual change intended.

- **Resume and email removed from the site** (Ryan's call, 2026-10-16). The hero pill is LinkedIn and GitHub only. The PDF (`dl-r7x9k2.pdf`, a March 2026 file that still listed Little Hammer Labs), `download.js`, the About page "View Resume" button, both download handlers, the `robots.txt` disallow line, and the mailto icon are gone. Rationale: every application already carries a current tailored resume, so the site copy could only be redundant or stale, and the mailto handed the address to any headless scraper
- **Blog nav removed for good.** ryanpdlittle.com retired 2026-10-13 and now 301s to ryan-little.com, so the mobile Blog tab opened a second copy of the homepage. `satellite5` dropped from the service worker precache and the satellite config comments
- **Content:** Primal Chase card rewritten for the v2 arcade build live since 2026-09-26; Summit Register blurb no longer references the blog; Currently Studying names the three fall courses (no numbers or grades); `sitemap.xml` drops `/adventures` and carries fresh lastmod dates; `404.html` route list matches the router
- **Font Awesome and Google Fonts removed.** Icons are an inline SVG sprite at the bottom of `index.html` (ten Font Awesome Free paths, CC BY 4.0, rendered via `icon(name)` in page-renderer.js and `.icon` in global.css; `content.json` icon fields are now bare names). Inter is a self-hosted variable woff2 latin subset in `public/fonts/`, preloaded, also used by `/earth`. Two third-party origins and ~260KB of font files gone from the critical path
- **Homepage cloud texture 4096 → 2048** (`CLOUD_TEXTURE_URL_HOME`), ~1.1MB less per cold load. `/earth` keeps 4k/8k
- **Eight content images resized** to ≤1600px (≤2000px for enlargeable portfolio images), WebP q82: 12.6MB → 7.2MB across the 33 referenced images. Three orphaned LHL images deleted
- **CSP:** service worker registration moved into `main.js`, so `script-src` no longer needs `'unsafe-inline'`; `font-src` is `'self'`; cdnjs and Google origins removed
- **Service worker:** offline navigation fallback matched `/index.html`, which was never a cache key; now matches the precached `/`. Cache bumped to `v2-6`
- **Router:** `navigateBack()` now calls `history.back()` when the page entry was pushed from the globe, so browser Back no longer lands on a duplicate home entry and re-runs the satellite fade-in. Deep-linked entries keep the `replaceState` path. The popstate handler ignores a null route when already on the globe
- **Deps:** vite 8.0.16 → 8.3.4 (clears three high dev-only audit findings), three 0.184 → 0.186. `scene.js` moved from the deprecated `THREE.Clock` to `THREE.Timer` (`connect(document)` handles tab visibility)

## Recent Work (2026-08-17)

Content refresh audited against The Atlas, plus a CI bump. No code changes — `content.json` and `index.html` metadata only.

- **Added two Penn State portfolio pieces** at the top of the GIS section: the published **California Wildfires Since 2000 StoryMap** (link + cover image, captured headless from the live page at 1600x890 WebP) and the **Wildfire Structure Risk Tool** (GEOG 485 final: arcpy toolbox, DEM slope + LANDFIRE fuel reclass, 100 ft defensible space radius, Idyllwild test area). The risk tool has no image — its ArcGIS Pro outputs live on the Windows machine
- **Removed Little Hammer Labs entirely** — the portfolio card and its DGA Transcriber sub-item, the About page "Building" card, and the schema.org person description in `index.html`. LHL was archived in the vault 2026-08-12 as dormant. `lhl-logo.webp`, `dgatranscribericon.webp` and `lhlhammer_transback.webp` are now orphaned in `public/images/`
- **About: "Building" → "Currently Studying"** (graduation-cap icon) — Penn State Graduate Certificate in Spatial Data Science, the two finished courses, and the credits carrying into the M.S. Kept as the third card so the `sections.slice(0, 3)` grid layout holds. No grades, no course numbers, per Ryan
- **Development section restructured:** the "Personal Sites" paired card became a **"Writing"** paired card holding **Pyrogeography** and **Summit Register**, both described as in preparation with no outbound links (neither publication is public yet). `ryan-little.com` split out as its own item; `ryanpdlittle.com` no longer appears as a portfolio entry (the Blog nav link was removed 2026-10-16 after the blog retired)
- **CI:** `deploy.yml` off Node 20 and deprecated action majors (checkout@v6, setup-node@v7 on Node 22, configure-pages@v6, upload-pages-artifact@v5, deploy-pages@v5)
- Adventures page left untouched — Ryan is considering removing it, so the missing 2026 trips (Zion, the World Cup weekend, Whitney) and the 12 countries / 22 national parks counters were deliberately not updated. The vault's Travel History recount gets 9 and 9

## Recent Work (2026-06-17)

Major feature pass on the **`/earth` ambient screensaver** (separate entry; homepage globe left visually unchanged — all `/earth`-only effects are gated behind `createEarth` options):

- **Visible sun** (`globe/sun.js`) — billboard locked to the live subsolar point, ray-test limb occlusion so the Earth eclipses it on the night side
- **Moon texture** — real lunar surface map (`moon.webp`, Solar System Scope CC-BY 4.0); was a flat gray sphere
- **Geographic graticule** (`globe/graticule.js`) — 15° lat/long lines, equator/prime-meridian highlighted, named circles (tropics ±23.44°, polar ±66.56°); degree + name labels, horizon-culled
- **Country borders** (`globe/borders.js`) — white Natural Earth 110m outlines pre-flattened to `public/data/borders.json` (47KB gzip), single LineSegments draw call
- **Layer legend** (`globe/legend.js`) — hover-revealed panel toggling clouds, borders, cities, graticule, day/night, atmosphere, sun, moon; state persisted to localStorage
- **8192×4096 day/night/cloud textures** on capable GPUs (gated by `renderer.capabilities.maxTextureSize >= 8192`), 4096 fallback for mobile; `earth-day-8k.webp` / `earth-night-8k.webp` bundled, HQ clouds (`CLOUD_TEXTURE_URL_HQ`) fetched live
- Round glowing city markers (replaced white squares, shrunk to 0.012); +18% earth brightness + boosted atmosphere rim — both `/earth`-only uniforms
- **Cloud refresh aligned to matteason's true 3h cadence** (`cloud-schedule.js`, synoptic UTC hours + 25min margin) — applied to homepage globe too
- Tried and **removed during iteration**: bloom post-processing (too bright), ISS live tracker (read oddly), earthquakes (USGS) + wildfires (NASA EONET) data layers — settled on a clean borders-only data overlay
- New modules: `sun.js`, `graticule.js`, `legend.js`, `borders.js`, `geo.js`, `cloud-schedule.js`. Merged `earth-enhancements` → main, deployed live.

## Recent Work (2026-06-11)

- **Vite 7 → 8 upgrade** (Rolldown): `rollupOptions` → `rolldownOptions`, `manualChunks` → `output.codeSplitting.groups`
- **Code-split Three.js**: new `src/scene-boot.js` holds all Three-dependent bootstrap, loaded via dynamic `import()` from `main.js`. Router, mobile nav, page rendering, and hero links boot immediately; `showPageNow`/`hidePageNow` DOM-only fallbacks handle navigation before the scene is ready. Initial blocking JS 144.7KB → 11.4KB gzipped
- 7-angle agent review of the full diff: most candidates refuted against code (raycaster/pool invariant holds; reduced-motion removal is self-consistent; deep-link `isPaused` state correct; error paths covered). One fix applied: extracted duplicated resume download handler into `src/download.js`
- Cloudflare auto-injection issue verified resolved on the live site (single clean beacon tag); wrangler OAuth can't manage Web Analytics — dashboard only
- Content audit: all 33 referenced images exist on disk ("missing images" item was stale); see Remaining Work for polish items
- Hardened resume download handlers (`main.js`, `page-renderer.js`) — try/catch + `res.ok` check + anchor appended to DOM for Safari; user-visible alert on failure
- Per-route `document.title` in `router.js` (e.g. "About Me — Ryan Little"); home title restored on back/popstate
- Removed `prefers-reduced-motion` CSS block from `global.css` — decided against accessibility machinery for a personal site (recoverable from git history)
- Removed redundant `.filter()` allocation in `checkStarHit` (`shooting-star.js`) — pool invariant guarantees active stars are visible/uncaught
- Removed incorrect `esc()` on `data-resume-link` attribute value (read via `.dataset`, not rendered)
- Deps: three 0.182 → 0.184 (+1.6KB gzipped), vite → 8.0.16
- **Repositioning**: hero subtitle and all head metadata (title, meta/OG/Twitter descriptions, schema.org jobTitle) now say "Geospatial Analyst" only — Developer identity removed "for now" per Ryan; content.json body mentions of web development left as-is

## Recent Work (2026-05-14)

- Fixed full-page screenshot support — `page-open` class on `<html>` switches `#page-container` from `position: fixed` to `position: absolute` when a page is open, allowing browsers and iOS to detect full document height
- Fixed interval leaks — `sunCacheInterval` and cloud refresh intervals now properly guarded; IDs stored
- Deduplicated error UI — `showWebGLError` / `showInitError` merged into `showFatalError(message)`
- Hardened Methuselah age calc — parses base age + year from content string via regex instead of hardcoded string match
- Added Cloudflare Web Analytics beacon snippet directly to `index.html` — fixes CORS/SRI errors from Cloudflare's auto-injected tag using a mismatched integrity hash

## Remaining Work

- Content polish (audited 2026-06-11 — all 33 referenced images exist on disk; spain_portugal/rocky_mountain "missing images" item was stale):
  - `rocky-mountain` description is the thinnest entry — no named trail/summit/landmark
  - `japan` entry uses `osaka_headshot.webp` but Osaka isn't in its location list ("Tokyo, Kyoto, Hiroshima, Nara")
  - About page: the Greenland image (`wateringreenland-crop.webp`) is captioned as professional remote-sensing work — could read as CACI-specific
- **Adventures page: hidden, kept.** Ryan is refreshing Travel History to feed it. When it comes back: national parks counter 14 → 16, add Zion (Mar 2026), Bay Area (Jun 2026), Italy (Aug–Sep 2026) panels, and re-add `adventures` to the router, sitemap, 404.html, and satellite config
- **Eaton Fire card needs a map image**, such as the hot spot or local coefficient map exported from ArcGIS Pro
- **Wildfire Structure Risk Tool needs a map image.** A risk-scored structure export from ArcGIS Pro would do it; the project files are on the Windows machine
- **Writing card links.** Pyrogeography and Summit Register are named without links because neither has published. Add `link` fields once posts exist (`pyrogeography.substack.com` and `summitregister.substack.com`)
- **CSP console error on the live site** comes from an inline script Cloudflare injects (`window.__CF$cv$params`), which `script-src` correctly blocks. Turn off the feature that injects it in the Cloudflare dashboard; not fixable in the repo
- **Rewrite the ten portfolio `summary` lines** in `content.json` (drafted by Claude 2026-12-09)
- **Layout review items not taken (2026-12-09):** one image export carries a baked white margin (`santabarbarafireperimeters.webp`); on the home page a satellite label can touch its sprite at the top and bottom of the orbit (`satellite-orbit.js` uses a fixed label offset); on portrait tablets the orbit labels show alongside the nav buttons
- **Routing review items not taken (2026-12-10):** after a reload on a page reached by clicking, the in-page Back button rewrites the history entry in place, so the browser's Back then shows the same page once more; `public/404.html` lists the routes by hand and the build does not check it against `routes.js`; project pages share the home `og:image`; the sitemap stamps every URL with the build date
- **About row two is uneven** on desktop: Outside of Work is two lines beside Currently Studying, which leaves about 140px of empty card
- **2026-12-09 audit items not taken:** the load-weight tier, and small cleanup bugs (minigame popstate, a double catch, a legend crash, cloud texture retry)

## Someday / Maybe

- Cross-browser audit (Safari, Firefox, Chrome)
- Single source of truth for page titles (`ROUTE_TITLES` in `routes.js` duplicates content.json titles — fine at 4 static pages)
