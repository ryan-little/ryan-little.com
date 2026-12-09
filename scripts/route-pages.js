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
