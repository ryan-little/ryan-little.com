# Conventions

## JavaScript

- ES modules throughout — `import`/`export`, no CommonJS, no `window` globals
- No framework — vanilla JS only
- Three.js per-frame logic registers via `scene.js`'s `onUpdate(callback)` — do not add logic directly to the render loop
- Prefer named exports over default exports for module clarity

## CSS

- Custom properties defined in `src/styles/global.css` — use them everywhere
- No inline styles or style manipulation via JS (except Three.js canvas positioning)
- CSS Grid for page layouts; Flexbox for alignment within components
- Content pages share one card skin (`.card`), one button (`.btn`), and the spacing and type tokens in `global.css` (`--card-pad`, `--gap-cards`, `--fs-body`, `--fs-caption`, `--fs-card-title`, `--fs-section-title`). Use them instead of new one-off values
- Alignment: page titles and section headings are centered; inside a card the title, text, and buttons share the left edge. Trees cards stay centered (Ryan's call, 2026-12-09)
- Content page animations are opacity fades only
- Mobile-first where possible

## Three.js

- Objects that need per-frame updates register with `onUpdate()`, not a separate `requestAnimationFrame`
- Satellite sprites: `depthTest: false` (render above Earth mesh)
- Occlusion: JS ray-sphere intersection test — don't rely on depth buffer for sprite visibility
- Tidal locking pattern: `material.rotation = angle + Math.PI` for Earth-facing sprites

## Assets

- Images: WebP format preferred. An image entry in `content.json` carries its pixel `width` and `height` so the page holds its place before the image loads
- Thumbnails: the first image of each portfolio item and each tree photo also needs a small copy with the same file name in `public/images/thumbs/` (a missing one falls back to the full image): 840px wide for photos and maps, smaller for a logo or a source that is smaller, and 1200px for a landscape photo that fills a portrait frame (Methuselah)
- A changed image needs a new file name: Cloudflare caches `/images/` at the edge for a month
- Portfolio item fields: `slug` (kebab-case, gives the item a page at `/portfolio/<slug>`), `summary` (one line for the grid card and the page's meta description; the build fails without it), optional `thumbFocus` (`top` or `bottom`) to choose which part of the image the 16:9 thumbnail shows
- Static assets: `public/` (copied verbatim to `dist/`, not processed by Vite)
- Processed assets (imported in JS/CSS): `src/assets/` if needed
- Earth textures: NASA Blue Marble (day) + Black Marble (night) — do not replace without checking file size impact on bundle

## Color Palette

```
--accent: #e8a849        /* gold */
--muted:  #b0a8a0        /* warm gray */
--bg:     #000000        /* pure black */
```

## Typography

- Font family: Inter, self-hosted variable woff2 (latin subset) in `public/fonts/`
- Icons: inline SVG sprite at the bottom of `index.html`; render with `icon(name)` in page-renderer.js or `<svg class="icon"><use href="#icon-name"/></svg>`. No icon fonts, no CDN
- Satellite labels: 1.1rem, font-weight 600

## Animation Specs

- Hero entrance: 1.5s fade/slide
- Social links stagger: 1.2s–1.8s
- Satellite label stagger: 0s / 0.3s / 0.6s / 0.9s
- Card grid stagger: 8 levels, opacity only
- Satellite transition crossfade overlap: 450ms

## Build

- Dev: `npm run dev` → localhost:8500; `npm run preview` → localhost:8501 (both `strictPort`)
- Production: `npm run build` → `dist/`
- JS bundle budget: 150KB gzipped (currently ~139KB)
- Do not commit `dist/` — GitHub Pages deploys from the `dist/` output of the build action (or direct push; check current deploy method)
