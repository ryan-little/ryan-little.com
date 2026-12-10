import contentData from '../data/content.json';
import { navigateBack } from './router.js';
import { findProject } from './routes.js';

function esc(str) {
    if (!str) return '';
    const el = document.createElement('span');
    el.textContent = String(str);
    // innerHTML leaves quotes alone, and this output also goes into attributes
    return el.innerHTML.replace(/"/g, '&quot;');
}

// Inline SVG icon from the sprite in index.html (ids are icon-<name>)
function icon(name) {
    return `<svg class="icon icon-${esc(name)}" aria-hidden="true"><use href="#icon-${esc(name)}"/></svg>`;
}

// Remap v1 asset paths to v2 public paths
function img(path) {
    if (!path) return '';
    return '/' + path
        .replace('assets/images_webp/', 'images/')
        .replace('assets/images/', 'images/');
}

// Grid cards and tree photos load an 840px copy with the same file name from
// /images/thumbs/. If that copy is missing the full image loads instead.
function thumb(path) {
    return img(path).replace('/images/', '/images/thumbs/');
}

// Intrinsic size from content.json, so the layout holds its place before the image loads
function sizeAttrs(image) {
    const w = Number(image.width);
    const h = Number(image.height);
    return w > 0 && h > 0 ? ` width="${w}" height="${h}"` : '';
}

// A logo image sits beside the text instead of joining the gallery
function isLogo(image) {
    return Boolean(image?.alt?.includes('Logo'));
}

// Map route to satellite image. The pixel sizes let the header reserve the
// image's box before it loads, which the satellite fly-in measures.
const SATELLITE_IMAGES = {
    about: { src: '/satellites/satellite1.webp', width: 508, height: 280 },
    portfolio: { src: '/satellites/satellite2.webp', width: 517, height: 228 },
    trees: { src: '/satellites/satellite3.webp', width: 526, height: 237 },
    adventures: { src: '/satellites/satellite4.webp', width: 510, height: 238 },
};

// route is a top-level page ('about') or a project page ('portfolio/<slug>')
export function renderPage(route, satelliteId = null) {
    const container = document.getElementById('page-container');
    const renderers = {
        about: renderAbout,
        portfolio: renderPortfolio,
        adventures: renderAdventures,
        trees: renderTrees,
    };
    const project = route.startsWith('portfolio/')
        ? findProject(contentData, route.slice('portfolio/'.length))
        : null;

    if (project) {
        container.innerHTML = renderProject(project);
    } else if (renderers[route] && contentData[route]) {
        const satellite = SATELLITE_IMAGES[satelliteId || route] || null;
        container.innerHTML = renderers[route](contentData[route], satellite);
    } else {
        return;
    }

    // Back button: up one level (a project page returns to Portfolio, a page to the globe).
    // Links between pages are <a data-route>; main.js handles those clicks.
    container.querySelectorAll('.back-button').forEach(btn => {
        btn.addEventListener('click', () => navigateBack());
    });

    // Animate counters
    animateCounters(container);

    // Adventure image error fallback (replaces inline onerror for CSP compatibility)
    container.querySelectorAll('.adventure-image').forEach(imgEl => {
        imgEl.addEventListener('error', () => {
            imgEl.hidden = true;
            const placeholder = imgEl.nextElementSibling;
            if (placeholder) placeholder.hidden = false;
        }, { once: true });
    });

    // Thumbnail error fallback: load the full-size image
    container.querySelectorAll('img[data-full]').forEach(imgEl => {
        imgEl.addEventListener('error', () => { imgEl.src = imgEl.dataset.full; }, { once: true });
    });

    // Enlargeable image lightbox (always opens the full-size image)
    container.querySelectorAll('.enlargeable').forEach(imgEl => {
        imgEl.addEventListener('click', () => openLightbox(imgEl.dataset.full || imgEl.src, imgEl.alt));
    });

    // Scroll to top
    container.scrollTop = 0;
}

function openLightbox(src, alt) {
    const overlay = document.createElement('div');
    overlay.className = 'lightbox-overlay';

    const image = document.createElement('img');
    image.src = src;    // setAttribute handles encoding correctly — no esc() needed
    image.alt = alt;
    image.className = 'lightbox-image';
    overlay.appendChild(image);

    overlay.addEventListener('click', (e) => {
        e.stopPropagation(); // keep the closing click from reaching the window-level satellite handler
        overlay.classList.add('closing');
        overlay.addEventListener('animationend', () => overlay.remove(), { once: true });
    });
    document.body.appendChild(overlay);
}

function animateCounters(container) {
    const counters = container.querySelectorAll('.counter-number');
    counters.forEach(counter => {
        const target = parseInt(counter.textContent, 10);
        if (isNaN(target)) return;
        counter.textContent = '0';
        const duration = 1500; // ms
        const start = performance.now();
        function tick(now) {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            // Ease out
            const eased = 1 - Math.pow(1 - progress, 3);
            counter.textContent = Math.round(target * eased);
            if (progress < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
    });
}

function backButton(label) {
    return `<button class="btn back-button">${icon('arrow-left')}${esc(label)}</button>`;
}

// The satellite sits in a fixed-height slot so every page's title starts at the same height
function pageHeader(data, satellite) {
    return `
        <div class="page-header">
            ${satellite ? `<div class="page-satellite-slot"><img src="${satellite.src}" alt="Satellite" class="page-satellite"${sizeAttrs(satellite)}></div>` : ''}
            <h2>${esc(data.title)}</h2>
            <p>${esc(data.subtitle)}</p>
        </div>
    `;
}

function linkButtons(item) {
    if (!item.link && !item.github) return '';
    return `
        <div class="card-links">
            ${item.link ? `<a href="${esc(item.link)}" target="_blank" rel="noopener" class="btn">Visit${icon('arrow-right')}</a>` : ''}
            ${item.github ? `<a href="${esc(item.github)}" target="_blank" rel="noopener" class="btn">${icon('github')}GitHub</a>` : ''}
        </div>
    `;
}

// "Label: a, b, c" lines become one labeled group of chips per line
function labeledGroups(lines) {
    return `
        <div class="skill-groups">
            ${lines.map(line => {
                const split = line.indexOf(': ');
                const label = split > 0 ? line.slice(0, split) : '';
                const values = (split > 0 ? line.slice(split + 2) : line).split(', ');
                return `
                    <div class="skill-group">
                        ${label ? `<h4>${esc(label)}</h4>` : ''}
                        <ul class="chips">
                            ${values.map(value => `<li>${esc(value)}</li>`).join('')}
                        </ul>
                    </div>
                `;
            }).join('')}
        </div>
    `;
}

function renderAbout(data, satellite) {
    const sectionCard = s => `
        <div class="card section-card${s.layout === 'columns' ? ' wide' : ''}">
            <div class="card-title">
                ${icon(s.icon)}
                <h3>${esc(s.title)}</h3>
            </div>
            ${s.layout === 'columns' ? labeledGroups(s.content) : `
                <div class="section-content">
                    ${s.content.map(line => `<p>${esc(line)}</p>`).join('')}
                </div>
            `}
            ${s.image ? `
                <figure class="section-figure">
                    <img src="${img(s.image.webp)}" alt="${esc(s.image.alt)}" loading="lazy" class="section-image"${sizeAttrs(s.image)}>
                    ${s.image.caption ? `<figcaption class="image-caption">${esc(s.image.caption)}</figcaption>` : ''}
                </figure>
            ` : ''}
        </div>
    `;
    return `
        <div class="page about-page">
            ${backButton('Back to Earth')}
            ${pageHeader(data, satellite)}
            <div class="page-content">
                ${data.headshot ? `
                    <div class="headshot-container">
                        <img src="${img(data.headshot.webp)}" alt="${esc(data.headshot.alt)}" loading="lazy">
                        <p class="image-caption">${esc(data.headshot.caption)}</p>
                    </div>
                ` : ''}
                <div class="sections-grid">
                    ${data.sections.map(sectionCard).join('')}
                </div>
            </div>
        </div>
    `;
}

// Portfolio grid card: the whole card links to the project's own page.
// The thumbnail frame shows the middle of the image unless the item sets
// "thumbFocus": "top" or "bottom"; an item with no image shows its section icon.
function projectCard(item, section) {
    const route = `portfolio/${esc(item.slug)}`;
    const thumbClass = !item.image ? ' is-placeholder'
        : isLogo(item.image) ? ' is-logo'
        : item.thumbFocus ? ` focus-${esc(item.thumbFocus)}` : '';
    return `
        <a class="card project-card" href="/${route}" data-route="${route}">
            <div class="project-thumb${thumbClass}">
                ${item.image
                    ? `<img src="${thumb(item.image.webp)}" data-full="${img(item.image.webp)}" alt="${esc(item.image.alt)}" loading="lazy">`
                    : icon(section.icon)}
            </div>
            <div class="project-card-body">
                <h4>${esc(item.title)}</h4>
                <p>${esc(item.summary)}</p>
                <span class="project-card-more">View project${icon('arrow-right')}</span>
            </div>
        </a>
    `;
}

// Two related sites under one title (the Writing card); no page of their own
function pairedCard(item) {
    return `
        <div class="card paired-card">
            <h4>${esc(item.title)}</h4>
            <div class="paired-sites">
                ${item.sites.map(site => `
                    <div class="paired-site">
                        <h5>${esc(site.title)}</h5>
                        <p>${esc(site.description)}</p>
                        ${linkButtons(site)}
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

// An item with no slug has no page: show its full text in the grid instead
function plainCard(item) {
    return `
        <div class="card plain-card">
            <h4>${esc(item.title)}</h4>
            <p>${esc(item.description)}</p>
            ${linkButtons(item)}
        </div>
    `;
}

function renderPortfolio(data, satellite) {
    return `
        <div class="page portfolio-page">
            ${backButton('Back to Earth')}
            ${pageHeader(data, satellite)}
            <div class="page-content">
                ${data.sections.map(section => `
                    <div class="portfolio-section">
                        <div class="section-header">
                            ${icon(section.icon)}
                            <h3>${esc(section.title)}</h3>
                        </div>
                        <div class="portfolio-grid">
                            ${section.items.map(item => {
                                if (item.paired) return pairedCard(item);
                                if (item.slug) return projectCard(item, section);
                                return plainCard(item);
                            }).join('')}
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

// One project's own page at /portfolio/<slug>
function renderProject({ item, section }) {
    const images = [item.image, ...(item.additionalImages || [])].filter(Boolean);
    const logo = images.find(isLogo);
    const gallery = images.filter(image => !isLogo(image));
    const paragraphs = String(item.description || '').split(/\r?\n\s*\r?\n/).map(p => p.trim()).filter(Boolean);
    return `
        <div class="page project-page">
            ${backButton('Back to Portfolio')}
            <div class="page-header">
                <p class="page-eyebrow">${icon(section.icon)}${esc(section.title)}</p>
                <h2>${esc(item.title)}</h2>
            </div>
            <div class="page-content">
                <div class="card project-body">
                    ${logo ? `<img src="${img(logo.webp)}" alt="${esc(logo.alt)}" class="project-logo"${sizeAttrs(logo)}>` : ''}
                    <div class="project-text">
                        ${paragraphs.map(text => `<p>${esc(text)}</p>`).join('')}
                        ${linkButtons(item)}
                    </div>
                </div>
                ${gallery.length ? `
                    <div class="project-gallery${gallery.length > 1 ? ' multi' : ''}">
                        ${gallery.map(image => `
                            <figure class="project-figure">
                                <img src="${img(image.webp)}" alt="${esc(image.alt)}" loading="lazy" class="project-image enlargeable"${sizeAttrs(image)}>
                                ${image.caption ? `<figcaption class="image-caption">${esc(image.caption)}</figcaption>` : ''}
                            </figure>
                        `).join('')}
                    </div>
                    <p class="gallery-hint">Click ${gallery.length > 1 ? 'an' : 'the'} image to enlarge.</p>
                ` : ''}
            </div>
        </div>
    `;
}

function renderAdventures(data, satellite) {
    return `
        <div class="page adventures-page">
            ${backButton('Back to Earth')}
            ${pageHeader(data, satellite)}
            <div class="adventure-counters">
                <div class="counter">
                    <span class="counter-number">${esc(data.countriesVisited)}</span>
                    <span class="counter-label">Countries</span>
                </div>
                <div class="counter">
                    <span class="counter-number">${esc(data.nationalParksVisited)}</span>
                    <span class="counter-label">National Parks</span>
                </div>
            </div>
            <div class="page-content">
                <div class="adventures-grid">
                    ${data.panels.map(panel => `
                        <div class="card adventure-card${panel.isPlaceholder ? ' placeholder' : ''}">
                            ${panel.image ? `
                                <img src="${img(panel.image.webp)}" alt="${esc(panel.image.alt)}" loading="lazy" class="adventure-image">
                                <div class="adventure-image-placeholder" hidden>${icon('camera')}<span>Photo coming soon</span></div>
                            ` : (!panel.isPlaceholder ? `
                                <div class="adventure-image-placeholder">${icon('camera')}<span>Photo coming soon</span></div>
                            ` : '')}
                            <div class="adventure-info">
                                <h4>${esc(panel.title)}</h4>
                                <p class="adventure-location">${esc(panel.location)}</p>
                                <p class="adventure-date">${esc(panel.date)}</p>
                                <p>${esc(panel.description)}</p>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;
}

// Methuselah's age is stored with the year it was true ("4,854 years old (as of 2024)")
// and advanced to the current year here
function treeFacts(tree) {
    return (tree.stats?.items || []).map(stat => {
        let text = stat;
        if (tree.id === 'methuselah' && stat.startsWith('Age:')) {
            const match = stat.match(/(\d[\d,]+) years old.*\(as of (\d{4})\)/);
            if (match) {
                const baseAge = parseInt(match[1].replace(/,/g, ''), 10);
                const baseYear = parseInt(match[2], 10);
                const currentAge = baseAge + (new Date().getFullYear() - baseYear);
                text = `Age: ${currentAge.toLocaleString('en-US')} years old`;
            }
        }
        const split = text.indexOf(': ');
        return split > 0
            ? { label: text.slice(0, split), value: text.slice(split + 2) }
            : { label: '', value: text };
    });
}

// A number range ("600-800") stays on one line: a word joiner after the hyphen
function keepRanges(text) {
    return text.replace(/(\d)-(?=\d)/g, '$1-\u2060');
}

function renderTrees(data, satellite) {
    return `
        <div class="page trees-page">
            ${backButton('Back to Earth')}
            ${pageHeader(data, satellite)}
            <div class="page-content">
                <div class="trees-grid">
                    ${data.items.map(tree => `
                        <div class="card tree-card">
                            ${tree.image ? `
                                <img src="${thumb(tree.image.webp)}" data-full="${img(tree.image.webp)}" alt="${esc(tree.image.alt)}" loading="lazy" class="tree-image tree-image-${esc(tree.id)} enlargeable">
                            ` : ''}
                            <div class="tree-info">
                                <h4>${esc(tree.title).replace(' - ', '\u00a0- ')}</h4>
                                <p>${esc(tree.description)}</p>
                                ${treeFacts(tree).length ? `
                                    <dl class="tree-facts">
                                        ${treeFacts(tree).map(fact => `
                                            <div>
                                                <dt>${esc(fact.label)}</dt>
                                                <dd>${keepRanges(esc(fact.value))}</dd>
                                            </div>
                                        `).join('')}
                                    </dl>
                                ` : ''}
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;
}
