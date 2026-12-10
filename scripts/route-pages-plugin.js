import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { resolve } from 'path';
import { VALID_ROUTES, HOME_TITLE, listProjects, routeTitle, routeDescription } from '../src/pages/routes.js';
import { renderRoutePage, checkProjects, pacificDate, renderSitemap } from './route-pages.js';

// GitHub Pages serves /<route> from <route>.html with a 200, so each route gets
// its own copy of the final index.html with per-route head tags. Project pages
// land in portfolio/<slug>.html, and sitemap.xml is written from the same list.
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
            const projects = listProjects(content);
            checkProjects(projects);
            const routes = [...VALID_ROUTES, ...projects.map(p => `portfolio/${p.slug}`)];

            mkdirSync(resolve(outDir, 'portfolio'), { recursive: true });
            for (const route of routes) {
                const description = routeDescription(route, content);
                if (!description) throw new Error(`route-pages: no description for "${route}" in content.json`);
                const page = renderRoutePage(html, { route, title: routeTitle(route, content), description });
                writeFileSync(resolve(outDir, `${route}.html`), page);
                // /portfolio/ resolves whether GitHub Pages picks the file or the directory
                if (route === 'portfolio') writeFileSync(resolve(outDir, 'portfolio/index.html'), page);
            }
            // Replaces the static copy from public/
            writeFileSync(resolve(outDir, 'sitemap.xml'), renderSitemap(routes, pacificDate(new Date())));
        },
    };
}
