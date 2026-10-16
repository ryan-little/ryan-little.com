// 'adventures' temporarily removed (2026-08-20) — no satellite points to it right now.
// Restore alongside the satellite-orbit.js SATELLITE_CONFIG entry.
const VALID_ROUTES = ['about', 'portfolio', 'trees'];

const ROUTE_TITLES = {
    about:      'About Me | Ryan Little',
    portfolio:  'Portfolio | Ryan Little',
    trees:      'Trees I\'ve Visited | Ryan Little',
};

const HOME_TITLE = document.title;

let currentRoute = null;
let onNavigateCallback = null;
let onBackCallback = null;
// True when the current page entry was pushed from the globe (so history.back() lands on it).
let pushedFromGlobe = false;

export function initRouter({ onNavigate, onBack }) {
    onNavigateCallback = onNavigate;
    onBackCallback = onBack;

    window.addEventListener('popstate', (event) => {
        const route = event.state?.route || null;
        if (route && VALID_ROUTES.includes(route)) {
            currentRoute = route;
            pushedFromGlobe = false;
            document.title = ROUTE_TITLES[route];
            document.documentElement.classList.add('page-open');
            onNavigateCallback(route, { fromPopState: true });
        } else {
            if (!currentRoute) return; // already on the globe; nothing to transition
            currentRoute = null;
            pushedFromGlobe = false;
            document.title = HOME_TITLE;
            document.documentElement.classList.remove('page-open');
            onBackCallback({ fromPopState: true });
        }
    });

    checkDeepLink();
}

export function navigateTo(route) {
    if (!VALID_ROUTES.includes(route)) return;
    if (route === currentRoute) return;

    currentRoute = route;
    pushedFromGlobe = true;
    document.title = ROUTE_TITLES[route];
    history.pushState({ route }, '', `/${route}`);
    document.documentElement.classList.add('page-open');
    onNavigateCallback(route, { fromPopState: false });
}

export function navigateBack() {
    if (!currentRoute) return;
    if (pushedFromGlobe) {
        // Pop our own entry so browser Back doesn't land on a stale duplicate of home;
        // the popstate handler performs the transition.
        history.back();
        return;
    }
    // Deep-linked entry: there is no globe entry behind us, so rewrite in place.
    currentRoute = null;
    document.title = HOME_TITLE;
    history.replaceState({ route: null }, '', '/');
    document.documentElement.classList.remove('page-open');
    onBackCallback({ fromPopState: false });
}

export function getCurrentRoute() { return currentRoute; }

function checkDeepLink() {
    const redirectPath = sessionStorage.getItem('spa-redirect');
    if (redirectPath) {
        sessionStorage.removeItem('spa-redirect');
        if (VALID_ROUTES.includes(redirectPath)) {
            currentRoute = redirectPath;
            document.title = ROUTE_TITLES[redirectPath];
            document.documentElement.classList.add('page-open');
            history.replaceState({ route: redirectPath }, '', `/${redirectPath}`);
            onNavigateCallback(redirectPath, { fromPopState: false });
            return;
        }
    }

    const path = window.location.pathname.replace(/^\//, '').replace(/\/$/, '');
    if (path && VALID_ROUTES.includes(path)) {
        currentRoute = path;
        document.title = ROUTE_TITLES[path];
        document.documentElement.classList.add('page-open');
        history.replaceState({ route: path }, '', `/${path}`);
        onNavigateCallback(path, { fromPopState: false });
    }
}
