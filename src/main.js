import './styles/global.css';
import { initRouter, navigateTo, getCurrentRoute } from './pages/router.js';
import { parentRoute } from './pages/routes.js';
import { renderPage } from './pages/page-renderer.js';

// Set once the dynamically imported Three.js scene has fully booted.
// Until then, navigation falls back to instant DOM-only page show/hide.
let sceneApi = null;

// Store last clicked satellite for zoom transitions
let lastClickedSatellite = null;
let lastClickedSatelliteId = null;

// Page-to-page navigation (portfolio <-> a project page) fades through a content
// swap instead of running a satellite transition.
// The swap waits out most of the 0.4s opacity transition on #page-container
// (opacity is near 0.1 by then).
const PAGE_SWAP_DELAY = 250;
// The longest gap the OS still counts as a double-click.
const PAGE_SWAP_CLICK_LOCK = 500;
// Incremented by every swap and by a return to the globe; a superseded swap does nothing.
let swapSeq = 0;
// True from the start of a swap until the new page is rendered.
let swapPending = false;
// Until this time (performance.now clock) the second click of a double-click is dropped.
let swapLockUntil = 0;
// The route whose content is in the page container. During a swap's fade-out
// this is still the outgoing page, whatever the router says.
let shownRoute = null;
let portfolioScrollY = 0;

// The app positions the scroll itself on every navigation. The browser's own
// restoration would move the outgoing page mid-fade on Back/Forward.
history.scrollRestoration = 'manual';

// The 3D scene is how the home screen navigates, so without it the nav buttons
// show at every size. Content pages and deep links don't need the scene.
function showNoSceneFallback(message) {
    hideSpinner();
    document.documentElement.classList.add('no-scene');
    const note = document.createElement('p');
    note.className = 'fallback-note';
    note.textContent = message;
    document.getElementById('mobile-nav').before(note);
    document.querySelectorAll('.mobile-nav-item').forEach(link => {
        link.href = `/${link.dataset.route}`;
    });
}

function hideSpinner() {
    const spinner = document.getElementById('loading-spinner');
    if (spinner) {
        spinner.classList.add('hidden');
        spinner.addEventListener('transitionend', () => spinner.remove(), { once: true });
    }
}

// DOM-only versions of transitionToPage/transitionToGlobe, used when the
// Three.js scene hasn't loaded yet (e.g. a deep link on a cold cache).
function showPageNow() {
    const pageContainer = document.getElementById('page-container');
    document.getElementById('ui-overlay').classList.add('fading-out');
    pageContainer.scrollTop = 0;
    pageContainer.classList.remove('hidden');
    pageContainer.style.display = '';
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            // Skip if a Back to the globe arrived in the meantime
            if (getCurrentRoute()) pageContainer.classList.add('visible');
        });
    });
}

function hidePageNow() {
    const pageContainer = document.getElementById('page-container');
    document.getElementById('ui-overlay').classList.remove('fading-out');
    pageContainer.classList.remove('visible');
    pageContainer.classList.add('hidden');
    pageContainer.innerHTML = '';
    document.querySelectorAll('.lightbox-overlay').forEach(o => o.remove());
}

function swapPage(route, from) {
    const seq = ++swapSeq;
    const pageContainer = document.getElementById('page-container');
    swapPending = true;
    swapLockUntil = performance.now() + PAGE_SWAP_CLICK_LOCK;

    // The portfolio keeps its scroll position across a visit to a project page;
    // every other page starts at the top.
    if (shownRoute === 'portfolio' && parentRoute(route) === 'portfolio') {
        portfolioScrollY = window.scrollY;
    }
    const scrollY = route === 'portfolio' && parentRoute(from) === 'portfolio' ? portfolioScrollY : 0;

    // The lightbox lives on document.body, outside the page container
    document.querySelectorAll('.lightbox-overlay').forEach(o => o.remove());
    pageContainer.classList.remove('visible');
    setTimeout(() => {
        if (seq !== swapSeq) return;
        swapPending = false;
        renderPage(route);
        shownRoute = route;
        window.scrollTo(0, scrollY);
        pageContainer.classList.add('visible');
    }, PAGE_SWAP_DELAY);
}

// One delegated listener for the internal links pages render (a[data-route]).
// It runs in the capture phase so it can also drop clicks on a page that is on
// its way out (fading to the globe, or fading through a swap), and the second
// click of a double-click on "Back to Portfolio", which would otherwise land on
// the "Back to Earth" button that replaces it. A single click on the new page
// works as soon as the page is rendered.
document.getElementById('page-container').addEventListener('click', (event) => {
    const doubleClick = event.detail > 1 && performance.now() < swapLockUntil;
    if (!getCurrentRoute() || swapPending || doubleClick) {
        event.preventDefault();
        event.stopPropagation();
        return;
    }
    // Modified clicks fall through so the browser opens the real URL in a new tab
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[data-route]');
    if (!link) return;
    event.preventDefault();
    navigateTo(link.dataset.route);
}, true);

// Router boots immediately so content pages and deep links work
// even while the 3D scene is still loading.
initRouter({
    onNavigate: async (route, { from }) => {
        if (from) {
            swapPage(route, from);
            return;
        }
        renderPage(route, lastClickedSatelliteId);
        shownRoute = route;
        if (sceneApi) {
            await sceneApi.transitionToPage(lastClickedSatellite);
        } else {
            showPageNow();
            hideSpinner();
        }
        lastClickedSatellite = null;
        lastClickedSatelliteId = null;
    },
    onBack: async () => {
        swapSeq++; // a swap still fading out must not render over the globe
        swapPending = false;
        if (sceneApi) {
            await sceneApi.transitionToGlobe();
        } else {
            hidePageNow();
        }
    },
});

// Mobile nav button handlers — same router flow as satellite clicks, no animation
document.querySelectorAll('.mobile-nav-item').forEach(btn => {
    btn.addEventListener('click', (event) => {
        const route = btn.dataset.route;
        if (!route) return;
        // The no-scene fallback gives these an href; modified clicks open it in a new tab
        if (event.ctrlKey || event.metaKey || event.shiftKey) return;
        event.preventDefault();
        navigateTo(route);
    });
});

async function initGlobe() {
    const container = document.getElementById('scene-container');
    if (!container) {
        console.error('Scene container not found');
        return;
    }

    const sceneBoot = await import('./scene-boot.js');

    try {
        sceneBoot.startRenderer(container);
    } catch (err) {
        console.error('WebGL init failed:', err);
        showNoSceneFallback("Your browser doesn't support WebGL, so the 3D globe is off.");
        return;
    }

    await sceneBoot.populateScene({
        // Connect satellite clicks to router
        onSatelliteClick: (pageId, satellite) => {
            lastClickedSatellite = satellite;
            lastClickedSatelliteId = pageId;
            navigateTo(pageId);
        },
    });

    sceneApi = sceneBoot;
    hideSpinner();
}

initGlobe().catch((err) => {
    console.error('Init failed:', err);
    showNoSceneFallback('The 3D globe failed to load. Refresh to try again.');
});

// Service worker: registered here rather than inline so the CSP can drop 'unsafe-inline'
if ('serviceWorker' in navigator && location.hostname !== 'localhost') {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js');
    });
}
