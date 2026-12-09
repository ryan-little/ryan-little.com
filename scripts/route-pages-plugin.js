import { readFileSync, writeFileSync } from 'fs';
import { resolve } from 'path';
import { VALID_ROUTES, ROUTE_TITLES, HOME_TITLE } from '../src/pages/routes.js';
import { renderRoutePage } from './route-pages.js';

// GitHub Pages serves /<route> from <route>.html with a 200, so each route gets
// its own copy of the final index.html with per-route head tags.
export function routePages() {
    let config;
    return {
        name: 'route-pages',
        apply: 'build',
        configResolved(resolved) { config = resolved; },
        writeBundle() {
            const outDir = resolve(config.root, config.build.outDir);
            const html = readFileSync(resolve(outDir, 'index.html'), 'utf8');
            if (!html.includes(`<title>${HOME_TITLE}</title>`)) {
                throw new Error('route-pages: index.html <title> does not match HOME_TITLE in routes.js');
            }
            const content = JSON.parse(readFileSync(resolve(config.root, 'src/data/content.json'), 'utf8'));
            for (const route of VALID_ROUTES) {
                const description = content[route]?.subtitle;
                if (!description) throw new Error(`route-pages: no subtitle for "${route}" in content.json`);
                const page = renderRoutePage(html, { route, title: ROUTE_TITLES[route], description });
                writeFileSync(resolve(outDir, `${route}.html`), page);
            }
        },
    };
}
