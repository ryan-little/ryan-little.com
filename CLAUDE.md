# ryan-little.com

Space-themed personal portfolio. 3D Earth globe with orbiting satellite navigation and a shooting star minigame. Vite 8 + vanilla JS/CSS + Three.js r186, deployed to GitHub Pages.

## Stack

- **Build:** Vite 8 (Rolldown), vanilla ES modules, no framework. Three.js is code-split behind a dynamic import (`src/scene-boot.js`) — initial blocking JS ~12KB gzip
- **3D:** Three.js r186
- **Styles:** CSS Grid + custom properties
- **Hosting:** GitHub Pages (static build from `dist/`)
- **Fonts:** Inter variable (self-hosted latin subset, `public/fonts/`); icons are an inline SVG sprite in `index.html` (Font Awesome Free paths, CC BY 4.0)
- **Images:** WebP

## Commands

```bash
npm run dev      # Dev server on localhost:8500 (strictPort, no auto-open)
npm run build    # Production build → dist/ (also emits about/portfolio/trees.html)
npm run preview  # Preview production build on localhost:8501
```

## Project Structure

```
src/
  main.js              # Entry point; router/nav/hero boot immediately; tracks lastClickedSatellite
  scene-boot.js        # All Three.js bootstrap, loaded via dynamic import() from main.js
  constants.js         # Shared constants
  globe/               # Three.js 3D scene
    scene.js           # Renderer, camera, render loop, onUpdate(), animateCamera()
    earth.js           # Earth mesh + day/night shader + atmosphere
    satellites.js      # Satellite sprites, XY-plane orbits, HTML labels, raycasting, glow
    starfield.js       # 9,000 star particles (ShaderMaterial, power distribution, Milky Way band)
    galaxies.js        # 26 galaxy/nebula sprites on sky sphere with anti-clustering
    astro.js           # Pure sun/moon position math (Astronomical Almanac low precision), runs under plain node
    lighting.js        # Sun direction in Earth object space, from astro.js
  game/                # Shooting star minigame
    minigame.js        # State machine: idle → countdown → active → ending → cooldown
    shooting-star.js   # Object pool of 60 shooting stars, edge-spawning
    scoring.js         # Score, combos, localStorage high score
  pages/               # Content pages
    routes.js          # Route list + titles, shared by the router and the build (no DOM, no node imports)
    router.js          # SPA router (History API; 404.html redirect is the fallback for unknown paths)
    transition.js      # Satellite exit/entrance animations + page crossfade
    page-renderer.js   # Renders 4 pages from content.json; special-case image handling
  styles/
    global.css         # Base styles, CSS variables, satellite labels, hero animations
    pages.css          # Content page layouts, card animations, hover effects
    game.css           # Minigame overlay styles
    transitions.css    # Page transition opacity rules
  data/
    content.json       # All page content (v1 format; paths remapped at render time)
public/                # Static assets copied verbatim to dist/
  fonts/               # inter-latin.woff2 (variable, 300-700)
  textures/            # NASA Blue Marble (day) + Black Marble (night), 4096×2048; 8k variants for /earth
  satellites/          # satellite1-4.webp (1-3 in orbit; 4 is the hidden Adventures satellite)
  galaxies/            # galaxy1-26.webp (cropped from spritesheet)
  images/              # Content images (WebP)
  404.html             # GitHub Pages SPA deep-link redirect
scripts/               # Build-time Vite plugin: writes dist/<route>.html with per-route head tags
docs/plans/            # Historical design + implementation plans (read-only reference)
```

## Key Architecture

The Three.js scene is the UI — satellites are the nav items. See ARCHITECTURE.md for component breakdown, data flow, and key patterns.

## Conventions

See CONVENTIONS.md.

## Branch Notes

- `main` — production (GitHub Pages deploys from here)
- `v2` branch existed during the refactor; merged to main. All work goes directly to main now.
