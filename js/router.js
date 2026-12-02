// Minimal History-API router. Each route maps to a view module exporting
//   render(ctx) → HTML string
//   mount(root, ctx) → optional cleanup function
// where ctx = { view, search }.

import { pathToView } from './lib/routes.js';
import { mountComponents } from './ui.js';

const DEFAULT_TITLE = 'SYSLight — Premium Architectural LED Lighting';

const VIEW_LOADERS = {
  home: () => import('./views/home.js'),
  about: () => import('./views/about.js'),
  products: () => import('./views/products-hub.js'),
  'product-category': () => import('./views/product-category.js'),
  'product-detail': () => import('./views/product-detail.js'),
  'smart-lights': () => import('./views/smart-lights.js'),
  'home-automation': () => import('./views/home-automation.js'),
  projects: () => import('./views/projects.js'),
  'project-detail': () => import('./views/project-detail.js'),
  professionals: () => import('./views/professionals.js'),
  contact: () => import('./views/contact.js'),
};

const VIEW_TITLES = {
  professionals: 'For Professionals — SYSlight',
};

/** Permanent redirects from the original next.config. */
const REDIRECTS = {
  '/smart-living': '/smart-lights',
  '/about': '/about-us',
};

const state = {
  root: null,
  cleanup: null,
  token: 0,
  view: { type: 'home' },
  pathname: '/',
};

const normalize = (pathname) => pathname.replace(/\/+$/, '') || '/';

function teardown() {
  state.cleanup?.();
  state.cleanup = null;
}

function scrollToTop() {
  const lenis = window.__lenis;
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  window.scrollTo(0, 0);
}

async function renderCurrent({ scroll = true, restoreY = null } = {}) {
  const token = ++state.token;
  const pathname = normalize(location.pathname);
  const view = pathToView(pathname);
  const loader = VIEW_LOADERS[view.type] ?? VIEW_LOADERS.home;
  const mod = await loader();
  if (token !== state.token) return; // a newer navigation superseded this one

  teardown();
  state.view = view;
  state.pathname = pathname;

  const ctx = { view, search: new URLSearchParams(location.search) };
  state.root.innerHTML = mod.render(ctx);
  document.title = VIEW_TITLES[view.type] ?? DEFAULT_TITLE;

  const cleanups = [mountComponents(state.root)];
  const own = mod.mount?.(state.root, ctx);
  if (typeof own === 'function') cleanups.push(own);
  state.cleanup = () => cleanups.forEach((fn) => fn());

  if (restoreY != null) {
    window.__lenis?.scrollTo(restoreY, { immediate: true, force: true });
    window.scrollTo(0, restoreY);
  } else if (scroll) {
    scrollToTop();
  }

  window.dispatchEvent(new CustomEvent('routechange', { detail: { pathname, view } }));
}

/** Navigate to an internal URL (path + optional query/hash). */
export function navigate(url, { replace = false, scroll = true } = {}) {
  const target = new URL(url, location.href);
  const path = normalize(target.pathname);
  target.pathname = REDIRECTS[path] ?? target.pathname;
  const next = target.pathname + target.search + target.hash;
  const current = location.pathname + location.search + location.hash;

  if (next === current && !replace) return;

  const samePage = normalize(target.pathname) === state.pathname;

  // Remember the scroll position of the page we are leaving (for Back).
  history.replaceState({ ...(history.state ?? {}), scrollY: window.scrollY }, '');
  if (replace) history.replaceState({}, '', next);
  else history.pushState({}, '', next);

  if (samePage) {
    // Same route, different query: keep the mounted view (it listens for this).
    window.dispatchEvent(new CustomEvent('querychange', { detail: { search: target.search } }));
    return;
  }
  renderCurrent({ scroll });
}

/** Update the query string without re-rendering or scrolling (filters). */
export function replaceQuery(params) {
  const query = params.toString();
  const next = location.pathname + (query ? `?${query}` : '');
  if (next !== location.pathname + location.search) history.replaceState({}, '', next);
}

export const route = {
  get view() {
    return state.view;
  },
  get pathname() {
    return state.pathname;
  },
};

export function startRouter(root) {
  state.root = root;
  history.scrollRestoration = 'manual';

  const redirected = REDIRECTS[normalize(location.pathname)];
  if (redirected) history.replaceState({}, '', redirected + location.search + location.hash);

  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const anchor = event.target.closest?.('a[href]');
    if (!anchor) return;
    if (anchor.target && anchor.target !== '_self') return;
    if (anchor.hasAttribute('download')) return;

    const url = new URL(anchor.href, location.href);
    if (url.origin !== location.origin) return;
    if (/\.[a-z0-9]{2,5}$/i.test(url.pathname)) return; // files (pdf, images…)
    // In-page hash links are handled by Lenis / the browser.
    if (url.pathname === location.pathname && url.hash && url.search === location.search) return;

    event.preventDefault();
    navigate(url.pathname + url.search + url.hash);
  });

  window.addEventListener('popstate', (event) => {
    const samePage = normalize(location.pathname) === state.pathname;
    if (samePage) {
      window.dispatchEvent(new CustomEvent('querychange', { detail: { search: location.search } }));
      return;
    }
    renderCurrent({ scroll: false, restoreY: event.state?.scrollY ?? 0 });
  });

  return renderCurrent({ scroll: false });
}
