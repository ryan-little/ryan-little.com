// Shared by the browser bundle and the build; keep free of DOM and node imports.
// Functions that need page content take it as an argument, so the build can
// pass content.json read with fs and the browser can pass the bundled import.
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

// Routes are strings: a top-level page ('about') or a project page
// ('portfolio/<slug>'). A portfolio item gets a project page by having a slug.
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isValidSlug(slug) {
    return typeof slug === 'string' && SLUG_PATTERN.test(slug);
}

export function listProjects(content) {
    const projects = [];
    for (const section of content.portfolio.sections) {
        for (const item of section.items) {
            if (item.slug) {
                projects.push({ slug: item.slug, title: item.title, summary: item.summary, item, section });
            }
        }
    }
    return projects;
}

export function findProject(content, slug) {
    return listProjects(content).find(p => p.slug === slug) || null;
}

// Accepts 'about', '/portfolio/', 'portfolio/eaton-fire.html', 'portfolio/index.html'.
// Returns null for anything that is not a page, including an unknown project slug.
export function parseRoute(path, content) {
    const clean = String(path || '')
        .replace(/^\/+|\/+$/g, '')
        .replace(/\.html$/, '')
        .replace(/\/index$/, '');
    if (VALID_ROUTES.includes(clean)) return { route: clean, page: clean, slug: null };
    const match = clean.match(/^portfolio\/([^/]+)$/);
    if (match && findProject(content, match[1])) {
        return { route: clean, page: 'portfolio', slug: match[1] };
    }
    return null;
}

// The page one level up: 'portfolio' for a project page, null (the globe) otherwise.
export function parentRoute(route) {
    return typeof route === 'string' && route.startsWith('portfolio/') ? 'portfolio' : null;
}

export function routeTitle(route, content) {
    const parsed = parseRoute(route, content);
    if (!parsed) return HOME_TITLE;
    if (!parsed.slug) return ROUTE_TITLES[parsed.page];
    return `${findProject(content, parsed.slug).title} | Ryan Little`;
}

export function routeDescription(route, content) {
    const parsed = parseRoute(route, content);
    if (!parsed) return null;
    if (!parsed.slug) return content[parsed.page].subtitle;
    return findProject(content, parsed.slug).summary;
}
