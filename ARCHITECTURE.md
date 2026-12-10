# Architecture

## Overview

The Three.js scene is the entire UI. The 3D Earth globe and its orbiting satellites serve as the landing page; each satellite is a nav item. Clicking one triggers a transition animation into a content page. All page content comes from `src/data/content.json`. A custom SPA router using the History API handles navigation without page reloads.

```
Browser
  └── Vite 8 / Rolldown (dev/build)
       └── main.js (entry — router, mobile nav, page rendering, hero links; ~11KB gzip initial)
            ├── pages/          — SPA router, transitions, content renderer
            └── scene-boot.js   — dynamic import(); all Three.js bootstrap (~131KB three chunk, async)
                 ├── globe/     — Three.js scene (Earth, satellites, starfield, galaxies, lighting)
                 └── game/      — Shooting star minigame (state machine, object pool, scoring)
```

Until `scene-boot.js` finishes loading, navigation uses DOM-only fallbacks (`showPageNow`/`hidePageNow` in main.js) so deep links render immediately; once booted, `sceneApi` gates the full satellite transitions.

## Components

### Globe (`src/globe/`)

| Module | Responsibility |
|--------|----------------|
| `scene.js` | WebGL renderer, camera, render loop. Exposes `onUpdate(cb)` for per-frame callbacks and `animateCamera()` for smooth transitions. |
| `earth.js` | Earth mesh with a custom day/night GLSL shader. Day side: `0.5 + 1.3 * intensity` (max 1.8x). Night side: boosted 1.4x. Atmosphere glow at 1.3x with warm blue-white tint. Earth rotates at 90s/rev (decorative). |
| `satellites.js` | 4 satellite sprites on XY-plane orbits (always facing camera). Tidal-locked to Earth (`rotation = angle + Math.PI`). HTML labels positioned via JS projection (no CSS2DRenderer). Ray-sphere occlusion test per frame hides labels/sprites behind Earth. |
| `starfield.js` | 9,000 stars via custom `ShaderMaterial`. 6,000 main field + 3,000 Milky Way band (tilted 30°). 40 feature stars (6–10px, warmer colors). 1,000 twinkling stars. Power distribution for size variance. |
| `galaxies.js` | 26 galaxy/nebula sprites on a 400-unit sky sphere. Additive blending, random sizes (10–50 units), random rotations. 120-unit minimum spacing (anti-clustering). Slow Y+X drift matching starfield. |
| `astro.js` | Sun and moon positions from the Astronomical Almanac low-precision formulae, in continuous UTC with the equation of time. Pure math, so it can be checked under plain node. |
| `lighting.js` | Turns the subsolar point from `astro.js` into a sun direction in Earth object space for the day/night terminator. |

### Minigame (`src/game/`)

State machine: `idle → countdown → active → ending → cooldown`

- Spawns 2–3 shooting stars at a time with accelerating interval (0.4s → 0.15s)
- Object pool of 60 shooting stars — avoids GC pressure during peak activity
- Score, combos, and high score persisted to `localStorage`
- Satellites disabled (raycasting + pointer events blocked) during active game state
- Background shooting stars blocked during content page view

### Pages (`src/pages/`)

- **Routes:** a route is a string, either a top-level page (`about`, `portfolio`, `trees`) or a project page (`portfolio/<slug>`). A portfolio item in `content.json` gets a project page by having a `slug`; `pages/routes.js` holds the lookups (`listProjects`, `findProject`, `parseRoute`, `parentRoute`, `routeTitle`, `routeDescription`), which take the content as an argument so the build can use them under plain node.
- **Router:** History API. Every entry the app writes carries `{ route, prev }`, where `prev` is the route that pushed it, so `navigateBack()` (up one level: project page to Portfolio, page to globe) can pop its own entry when the target is behind it and rewrite in place when it is not (a deep link). An unknown project slug falls back to the Portfolio page.
- **Static pages:** the build writes `about.html`, `portfolio.html`, `trees.html`, `portfolio/<slug>.html` for each project, and `portfolio/index.html` (copies of `index.html` with per-page title, description, canonical, and OG tags, from `scripts/route-pages-plugin.js`), so GitHub Pages serves each URL with a 200. The same plugin writes `sitemap.xml` and fails the build on a duplicate or malformed slug or a project with no summary. `public/404.html` still redirects anything else to the globe.
- **Transitions:** On satellite click — satellite scales up to match the 200px static page image and animates to `.page-header` position. `measureSatelliteTarget()` briefly renders the target page invisibly to measure the exact bounding rect. Other satellites stagger-fade out. Page crossfades in at 450ms overlap. Return navigation reverses the animation. Moving between Portfolio and a project page has no satellite: `swapPage()` in `main.js` fades the container out, renders the new page, and fades back in, and Portfolio keeps its scroll position across the visit. Links between pages are `<a data-route>` handled by one delegated listener in `main.js`; a modified click opens the real URL in a new tab.
- **Page renderer:** Reads `content.json`, remaps v1 image paths (`assets/images_webp/X` → `/images/X`) at render time. The Portfolio page is a grid of cards (thumbnail, title, one-line `summary`) linking to project pages; a project page shows the full description, links, and every image except a logo (which sits beside the text) in a lightbox gallery. Grid cards and tree photos load 840px copies from `/images/thumbs/` and fall back to the full image if one is missing. Special-case handling: portfolio logo auto-detection (via alt text), per-tree crop positions (CSS classes `tree-image-<id>`), Methuselah age auto-computation, and an About section with `"layout": "columns"` rendered as labeled chip groups (Skills).

## Data Flow

1. `main.js` boots the router immediately, then dynamically imports `scene-boot.js`, which initializes the scene and registers all `onUpdate()` callbacks
2. User clicks satellite → `satellites.js` fires route via `router.js`
3. `router.js` updates History API, calls `transition.js`
4. `transition.js` measures target DOM position, animates satellite exit, fades other satellites
5. `page-renderer.js` builds page HTML from `content.json`
6. Page crossfades in; satellites hidden, input blocked
7. A project card click goes through the router to `swapPage()` in `main.js` (fade, render, fade), no satellite
8. Back navigation: a project page returns to Portfolio the same way; from a top-level page `transition.js` reverses and the satellite returns to orbit

## Key Patterns

- **`onUpdate(callback)`** — all per-frame logic registers with `scene.js`; no monolithic render loop
- **Object-space sun direction** — terminator accurate without quaternion transforms
- **JS ray-sphere occlusion** — WebGL depth buffer not queryable per-sprite; JS test runs cheaply at 4 satellites
- **`measureSatelliteTarget()`** — invisible DOM render to measure target position before animating
- **Content path remapping** — v1 data reused; renderer adapts paths, no data migration
