import contentData from '../data/content.json';
import { parseRoute, parentRoute, routeTitle } from './routes.js';

// Every history entry this app writes carries { route, prev }. route is null for the
// globe. prev is the route that pushed the entry ('globe' when pushed from the globe)
// and is absent on an entry created by a deep link (a reload included) or rewritten
// with replaceState, so navigateBack() can tell whether the entry behind it is the
// one it wants.

let currentRoute = null;
let onNavigateCallback = null;
let onBackCallback = null;
// The route navigateBack() expects its history.back() to land on (null = the globe);
// undefined when no such pop is in flight.
let pendingBack;

// The route for a URL path or a stored route, null for the globe.
// An unknown project slug falls back to the portfolio page.
function resolveRoute(path) {
    const parsed = parseRoute(path, contentData);
    if (parsed) return parsed.route;
    return /^\/*portfolio\//.test(path || '') ? 'portfolio' : null;
}

function urlFor(route) {
    return route ? `/${route}` : '/';
}

// Makes route (null = the globe) current and runs the matching transition.
function show(route, fromPopState) {
    const from = currentRoute;
    currentRoute = route;
    document.title = routeTitle(route, contentData);
    document.documentElement.classList.toggle('page-open', !!route);
    if (route) {
        onNavigateCallback(route, { fromPopState, from });
    } else {
        onBackCallback({ fromPopState });
    }
}

export function initRouter({ onNavigate, onBack }) {
    onNavigateCallback = onNavigate;
    onBackCallback = onBack;

    window.addEventListener('popstate', (event) => {
        // Entries with no state exist (the first home entry), so fall back to the URL.
        let route = resolveRoute(event.state?.route || location.pathname);
        if (pendingBack !== undefined && route !== pendingBack) {
            // The entry behind was rewritten in place after this one was pushed,
            // so its prev was stale; put the back target there.
            route = pendingBack;
            history.replaceState({ route }, '', urlFor(route));
        }
        pendingBack = undefined;
        // Also covers a pop to the globe while already on the globe.
        if (route !== currentRoute) show(route, true);
    });

    checkDeepLink();
}

export function navigateTo(route) {
    const target = parseRoute(route, contentData)?.route;
    if (!target || target === currentRoute) return;

    history.pushState({ route: target, prev: currentRoute || 'globe' }, '', urlFor(target));
    show(target, false);
}

// Up one level: a project page returns to the portfolio, a top-level page to the globe.
export function navigateBack() {
    // A second call before the popstate arrives would pop two entries
    if (!currentRoute || pendingBack !== undefined) return;
    const target = parentRoute(currentRoute);
    if (history.state?.prev === (target ?? 'globe')) {
        // The entry behind is the target: pop ours so browser Back doesn't land on a
        // stale duplicate of it. The popstate handler performs the transition.
        pendingBack = target;
        history.back();
        return;
    }
    // Deep-linked or rewritten entry: the target is not behind us, so rewrite in place.
    history.replaceState({ route: target }, '', urlFor(target));
    show(target, false);
}

export function getCurrentRoute() { return currentRoute; }

function checkDeepLink() {
    // Set by 404.html when GitHub Pages has no file for the path.
    const redirectPath = sessionStorage.getItem('spa-redirect');
    sessionStorage.removeItem('spa-redirect');

    const route = resolveRoute(redirectPath || location.pathname);
    if (!route) return;
    // Rewrite to the canonical URL (drops .html, a trailing slash, an unknown slug)
    history.replaceState({ route }, '', urlFor(route));
    show(route, false);
}
