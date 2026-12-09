// Shared by the browser bundle and the build; keep free of DOM and node imports.
// 'adventures' temporarily removed (2026-08-20) — no satellite points to it right now.
// Restore alongside the satellite-orbit.js SATELLITE_CONFIG entry.
// Must match the <title> in index.html; the build checks this.
export const HOME_TITLE = 'Ryan Little | Geospatial Analyst in San Diego, CA';

export const VALID_ROUTES = ['about', 'portfolio', 'trees'];

export const ROUTE_TITLES = {
    about:      'About Me | Ryan Little',
    portfolio:  'Portfolio | Ryan Little',
    trees:      'Trees I\'ve Visited | Ryan Little',
};
