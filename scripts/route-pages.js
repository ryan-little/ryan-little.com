import { isValidSlug } from '../src/pages/routes.js';

const SITE = 'https://ryan-little.com';

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// Each pattern captures the tag up to the value so only the value is replaced.
function replaceOnce(html, pattern, value, label) {
    const matches = html.match(new RegExp(pattern.source, 'g'));
    const count = matches ? matches.length : 0;
    if (count !== 1) {
        throw new Error(`route-pages: expected exactly one ${label} tag, found ${count}`);
    }
    return html.replace(pattern, (_, before, after) => before + value + after);
}

export function renderRoutePage(html, { route, title, description }) {
    const url = `${SITE}/${route}`;
    const t = escapeHtml(title);
    const d = escapeHtml(description);
    let out = html;
    out = replaceOnce(out, /(<title>)[^<]*(<\/title>)/, t, '<title>');
    out = replaceOnce(out, /(<meta name="description" content=")[^"]*(">)/, d, 'meta description');
    out = replaceOnce(out, /(<meta property="og:description" content=")[^"]*(">)/, d, 'og:description');
    out = replaceOnce(out, /(<meta name="twitter:description" content=")[^"]*(">)/, d, 'twitter:description');
    out = replaceOnce(out, /(<link rel="canonical" href=")[^"]*(">)/, url, 'canonical');
    out = replaceOnce(out, /(<meta property="og:url" content=")[^"]*(">)/, url, 'og:url');
    out = replaceOnce(out, /(<meta property="og:title" content=")[^"]*(">)/, t, 'og:title');
    out = replaceOnce(out, /(<meta name="twitter:title" content=")[^"]*(">)/, t, 'twitter:title');
    return out;
}

// projects: the output of listProjects() in routes.js. Throws on anything that
// would write a broken or colliding project page.
export function checkProjects(projects) {
    const seen = new Set();
    for (const { slug, title, summary } of projects) {
        // 'index' would overwrite portfolio/index.html, the copy of the portfolio page
        if (!isValidSlug(slug) || slug === 'index') {
            throw new Error(`route-pages: portfolio slug "${slug}" ("${title}") is not a usable kebab-case slug`);
        }
        if (seen.has(slug)) {
            throw new Error(`route-pages: duplicate portfolio slug "${slug}"`);
        }
        seen.add(slug);
        if (typeof summary !== 'string' || !summary.trim()) {
            throw new Error(`route-pages: portfolio item "${slug}" has no summary`);
        }
    }
}

// YYYY-MM-DD in Pacific time, whatever zone the build machine is in.
export function pacificDate(date) {
    const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit',
    }).formatToParts(date);
    const part = type => parts.find(p => p.type === type).value;
    return `${part('year')}-${part('month')}-${part('day')}`;
}

// routes: every page route; the home page is added here.
export function renderSitemap(routes, lastmod) {
    const urls = ['', ...routes].map(route => `  <url>
    <loc>${SITE}/${route}</loc>
    <lastmod>${lastmod}</lastmod>
  </url>`);
    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`;
}
