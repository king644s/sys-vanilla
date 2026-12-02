// Site header: logo, desktop nav with mega-menus, search, theme toggle, mobile drawer.
// The header has four independently-rendered panels (#nav-bar, #nav-search,
// #nav-mega, #nav-drawer) so opening one never re-triggers another's animation.

import { ROUTES } from '../lib/routes.js';
import { HEADER_SEARCH_EVENT, PRODUCT_NAV, PROJECT_NAV, SMART_NAV, brochureHref, quoteHref } from '../lib/site.js';
import { navigate, route } from '../router.js';
import { buttonClasses, esc, icon } from '../ui.js';
import { logo } from './logo.js';

const THEME_KEY = 'syflight-theme';

const state = {
  isOpen: false,
  activeDropdown: null, // 'products' | 'smart' | null
  isSearchOpen: false,
  query: '',
  theme: 'light',
};

const els = {};

/* ───────────── helpers ───────────── */

function isActive(viewType) {
  const type = route.view.type;
  if (viewType === 'products') return ['products', 'product-category', 'product-detail'].includes(type);
  if (viewType === 'projects') return type === 'projects' || type === 'project-detail';
  if (viewType === 'smart') return type === 'smart-lights' || type === 'home-automation';
  return type === viewType;
}

const navItemClass = (key) =>
  `relative inline-flex h-10 items-center gap-1 whitespace-nowrap rounded-sm px-2.5 xl:px-3 text-sm font-medium transition-colors duration-150 ${
    isActive(key) || state.activeDropdown === key ? 'text-cream' : 'text-text-dim hover:text-cream'
  }`;

const activeBar = (key) =>
  isActive(key)
    ? '<span class="absolute inset-x-2.5 xl:inset-x-3 -bottom-[15px] h-0.5 rounded-full bg-gold" aria-hidden="true"></span>'
    : '';

/* ───────────── panels ───────────── */

function renderBar() {
  const { activeDropdown, isSearchOpen, isOpen, theme } = state;
  const plainItems = [
    { key: 'projects', label: 'Projects', href: ROUTES.projects },
    { key: 'professionals', label: 'For Professionals', href: ROUTES.professionals },
    { key: 'about', label: 'About', href: ROUTES.about },
  ]
    .map(
      (item) => `
      <a href="${item.href}" data-dd-close class="${navItemClass(item.key)}">${item.label}${activeBar(item.key)}</a>`,
    )
    .join('');

  els.bar.innerHTML = `
    <div class="container-page flex h-[var(--header-height)] items-center gap-6">
      <a href="${ROUTES.home}" class="shrink-0" id="navbar-brand-logo" aria-label="SYSlight home">${logo({ size: 'md', className: '!h-11' })}</a>

      <nav class="hidden lg:flex items-center gap-0.5 xl:gap-1 xl:ml-4" aria-label="Primary">
        <a href="${ROUTES.products}" data-dd="products" class="${navItemClass('products')}" aria-expanded="${activeDropdown === 'products'}">
          Products
          ${icon('ChevronDown', `h-3.5 w-3.5 transition-transform ${activeDropdown === 'products' ? 'rotate-180' : ''}`)}
          ${activeBar('products')}
        </a>
        <a href="${ROUTES.smartLights}" data-dd="smart" class="${navItemClass('smart')}" aria-expanded="${activeDropdown === 'smart'}">
          Smart Living
          ${icon('ChevronDown', `h-3.5 w-3.5 transition-transform ${activeDropdown === 'smart' ? 'rotate-180' : ''}`)}
          ${activeBar('smart')}
        </a>
        ${plainItems}
      </nav>

      <div class="ml-auto flex items-center gap-1.5">
        <button type="button" data-action="toggle-search"
          class="hidden md:inline-flex h-10 w-10 items-center justify-center rounded-sm text-text-dim hover:bg-surface-alt hover:text-cream transition-colors"
          aria-label="Search products" aria-expanded="${isSearchOpen}">
          ${icon('Search', 'h-[18px] w-[18px]')}
        </button>

        <button type="button" data-action="toggle-theme"
          class="inline-flex h-10 w-10 items-center justify-center rounded-sm text-text-dim hover:bg-surface-alt hover:text-cream transition-colors"
          aria-label="Switch to ${theme === 'light' ? 'dark' : 'light'} theme">
          ${theme === 'light' ? icon('Moon', 'h-[18px] w-[18px]') : icon('Sun', 'h-[18px] w-[18px]')}
        </button>

        <a href="${ROUTES.contact}" class="max-md:hidden lg:max-xl:hidden ${buttonClasses('ghost', 'sm')} ${isActive('contact') ? 'text-gold' : ''}">Contact</a>
        <a href="${esc(quoteHref())}" class="max-sm:hidden ${buttonClasses('primary', 'sm')}">Get a quote</a>

        <button type="button" data-action="toggle-menu"
          class="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-sm text-cream hover:bg-surface-alt"
          aria-label="${isOpen ? 'Close menu' : 'Open menu'}" aria-expanded="${isOpen}">
          ${isOpen ? icon('X', 'h-5 w-5') : icon('Menu', 'h-5 w-5')}
        </button>
      </div>
    </div>`;
}

function renderSearch() {
  if (!state.isSearchOpen) {
    els.search.innerHTML = '';
    return;
  }
  els.search.innerHTML = `
    <div class="absolute inset-x-0 top-full border-b border-border bg-void animate-fade-in">
      <form data-search-form class="container-page flex items-center gap-3 py-4">
        ${icon('Search', 'h-5 w-5 text-text-ghost shrink-0')}
        <input type="search" data-search-input value="${esc(state.query)}"
          placeholder="Search by name, series or code — e.g. Snap, Latch, SL-FR"
          class="flex-1 bg-transparent text-lg text-cream placeholder:text-text-ghost focus:outline-none"
          aria-label="Search products">
        <button type="submit" class="${buttonClasses('primary', 'sm')}">Search</button>
      </form>
    </div>`;
  els.search.querySelector('[data-search-input]').focus();
}

function renderMega() {
  const dd = state.activeDropdown;
  if (!dd) {
    els.mega.innerHTML = '';
    return;
  }

  let body = '';
  if (dd === 'products') {
    body = `
      <div class="grid grid-cols-12 gap-8">
        <div class="col-span-4">
          <p class="eyebrow mb-4 text-text-ghost">Indoor lighting</p>
          <ul class="grid gap-1">
            ${PRODUCT_NAV.map(
              (item) => `
              <li>
                <a href="${esc(item.href)}" class="flex items-center justify-between rounded-sm px-3 py-2 -mx-3 text-sm text-cream hover:bg-surface-alt group">
                  ${esc(item.label)}
                  ${icon('ArrowRight', 'h-3.5 w-3.5 text-text-ghost opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all')}
                </a>
              </li>`,
            ).join('')}
          </ul>
        </div>
        <div class="col-span-3">
          <p class="eyebrow mb-4 text-text-ghost">Projects by sector</p>
          <ul class="grid gap-1">
            ${PROJECT_NAV.map(
              (item) => `
              <li><a href="${esc(item.href)}" class="block rounded-sm px-3 py-2 -mx-3 text-sm text-cream hover:bg-surface-alt">${esc(item.label)}</a></li>`,
            ).join('')}
          </ul>
        </div>
        <div class="col-span-5 grid grid-cols-2 gap-4">
          <a href="${ROUTES.products}" class="group card card-interactive flex flex-col justify-between p-5 bg-accent-soft border-transparent">
            ${icon('Lightbulb', 'h-6 w-6 text-gold')}
            <div>
              <p class="heading-3 mt-8">All products</p>
              <p class="mt-1 text-sm text-text-dim">Filter the full catalogue by series, section and code.</p>
              <span class="link-arrow mt-4">Browse catalogue ${icon('ArrowRight', 'h-4 w-4')}</span>
            </div>
          </a>
          <a href="${esc(brochureHref())}" class="group card card-interactive flex flex-col justify-between p-5">
            ${icon('Download', 'h-6 w-6 text-gold')}
            <div>
              <p class="heading-3 mt-8">Brochure</p>
              <p class="mt-1 text-sm text-text-dim">The complete SYSlight range with specifications.</p>
              <span class="link-arrow mt-4">Get the brochure ${icon('ArrowRight', 'h-4 w-4')}</span>
            </div>
          </a>
        </div>
      </div>`;
  } else {
    body = `
      <div class="grid grid-cols-12 gap-8">
        <div class="col-span-4">
          <p class="eyebrow mb-3 text-text-ghost">Smart Living</p>
          <p class="text-sm text-text-dim leading-relaxed max-w-xs">Tunable light and connected homes — designed, programmed and supported by our Mumbai team.</p>
        </div>
        <div class="col-span-8 grid grid-cols-2 gap-4">
          ${SMART_NAV.map(
            (item, i) => `
            <a href="${esc(item.href)}" class="group card card-interactive flex gap-4 p-5">
              <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm bg-accent-soft text-gold">
                ${icon(i === 0 ? 'Lightbulb' : 'House', 'h-5 w-5')}
              </span>
              <span>
                <span class="heading-3 block">${esc(item.label)}</span>
                <span class="mt-1 block text-sm text-text-dim">${esc(item.description)}</span>
              </span>
            </a>`,
          ).join('')}
        </div>
      </div>`;
  }

  els.mega.innerHTML = `
    <div class="absolute inset-x-0 top-full hidden lg:block border-b border-border bg-void shadow-lifted animate-fade-in" data-mega-panel>
      <div class="container-page py-8">${body}</div>
    </div>`;
}

function renderDrawer() {
  if (!state.isOpen) {
    els.drawer.innerHTML = '';
    return;
  }
  const links = [
    { key: 'home', label: 'Home', href: ROUTES.home },
    { key: 'products', label: 'Products', href: ROUTES.products },
    { key: 'smart-lights', label: 'Smart Lights', href: ROUTES.smartLights },
    { key: 'home-automation', label: 'Home Automation', href: ROUTES.homeAutomation },
    { key: 'projects', label: 'Projects', href: ROUTES.projects },
    { key: 'professionals', label: 'For Professionals', href: ROUTES.professionals },
    { key: 'about', label: 'About', href: ROUTES.about },
    { key: 'contact', label: 'Contact', href: ROUTES.contact },
  ];

  // Absolute, not fixed: the header's backdrop-filter makes it the containing
  // block for fixed descendants.
  els.drawer.innerHTML = `
    <div class="lg:hidden absolute inset-x-0 top-full z-50 h-[calc(100dvh-var(--header-height))] overflow-y-auto bg-void animate-fade-in" data-lenis-prevent>
      <div class="container-page flex flex-col gap-8 py-6">
        <form data-search-form class="relative">
          ${icon('Search', 'absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-ghost')}
          <input type="search" data-search-input value="${esc(state.query)}" placeholder="Search products" class="field pl-10" aria-label="Search products">
        </form>

        <ul class="flex flex-col divide-y divide-border border-y border-border">
          ${links
            .map(
              (item) => `
            <li>
              <a href="${item.href}" class="flex items-center justify-between py-4 text-lg font-medium ${isActive(item.key) ? 'text-gold' : 'text-cream'}">
                ${item.label}
                ${icon('ArrowRight', 'h-4 w-4 text-text-ghost')}
              </a>
            </li>`,
            )
            .join('')}
        </ul>

        <div class="grid gap-3">
          <a href="${esc(quoteHref())}" class="${buttonClasses('primary', 'lg', 'w-full')}">Get a quote</a>
          <a href="${esc(brochureHref())}" class="${buttonClasses('secondary', 'lg', 'w-full')}">${icon('Download', 'h-4 w-4')} Brochure</a>
        </div>
      </div>
    </div>`;
}

/* ───────────── state transitions ───────────── */

function renderAll() {
  renderBar();
  renderSearch();
  renderMega();
  renderDrawer();
}

function setDropdown(key) {
  if (state.activeDropdown === key) return;
  state.activeDropdown = key;
  renderBar();
  renderMega();
}

function setSearchOpen(open) {
  if (state.isSearchOpen === open) return;
  state.isSearchOpen = open;
  renderBar();
  renderSearch();
}

function setMenuOpen(open) {
  if (state.isOpen === open) return;
  state.isOpen = open;
  document.body.style.overflow = open ? 'hidden' : '';
  renderBar();
  renderDrawer();
}

function closeAll() {
  const changed = state.activeDropdown || state.isSearchOpen || state.isOpen;
  state.activeDropdown = null;
  state.isSearchOpen = false;
  state.isOpen = false;
  document.body.style.overflow = '';
  if (changed) renderAll();
}

function setTheme(theme) {
  state.theme = theme;
  document.documentElement.classList.toggle('dark', theme === 'dark');
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* storage unavailable */
  }
  renderBar();
}

function submitSearch(event) {
  event.preventDefault();
  const input = event.target.querySelector('[data-search-input]');
  const q = (input?.value ?? state.query).trim();
  window.dispatchEvent(new CustomEvent(HEADER_SEARCH_EVENT, { detail: q }));
  navigate(q ? `${ROUTES.products}?search=${encodeURIComponent(q)}` : ROUTES.products);
  state.query = '';
  closeAll();
}

/* ───────────── mount ───────────── */

export function mountNavbar() {
  const header = document.getElementById('site-header');
  els.bar = document.getElementById('nav-bar');
  els.search = document.getElementById('nav-search');
  els.mega = document.getElementById('nav-mega');
  els.drawer = document.getElementById('nav-drawer');

  let saved = null;
  try {
    saved = localStorage.getItem(THEME_KEY);
    // The typography switcher was retired; clear any stale selection.
    localStorage.removeItem('syflight-font');
  } catch {
    /* storage unavailable */
  }
  document.documentElement.removeAttribute('data-font');
  document.getElementById('syflight-font-theme')?.remove();
  state.theme =
    saved === 'dark' || saved === 'light'
      ? saved
      : document.documentElement.classList.contains('dark')
        ? 'dark'
        : 'light';
  document.documentElement.classList.toggle('dark', state.theme === 'dark');

  renderAll();

  header.addEventListener('mouseleave', () => setDropdown(null));

  header.addEventListener('mouseover', (e) => {
    const dd = e.target.closest('[data-dd]');
    if (dd) setDropdown(dd.dataset.dd);
    else if (e.target.closest('[data-dd-close]')) setDropdown(null);
  });
  header.addEventListener('focusin', (e) => {
    const dd = e.target.closest('[data-dd]');
    if (dd) setDropdown(dd.dataset.dd);
    else if (e.target.closest('[data-dd-close]')) setDropdown(null);
  });

  header.addEventListener('click', (e) => {
    const action = e.target.closest('[data-action]')?.dataset.action;
    if (action === 'toggle-search') return setSearchOpen(!state.isSearchOpen);
    if (action === 'toggle-theme') return setTheme(state.theme === 'light' ? 'dark' : 'light');
    if (action === 'toggle-menu') return setMenuOpen(!state.isOpen);

    // Any link inside the mega menu / drawer closes it.
    if (e.target.closest('a') && e.target.closest('#nav-mega')) setDropdown(null);
    if (e.target.closest('a') && e.target.closest('#nav-drawer')) setMenuOpen(false);
  });

  header.addEventListener('input', (e) => {
    if (e.target.matches('[data-search-input]')) state.query = e.target.value;
  });
  header.addEventListener('submit', (e) => {
    if (e.target.matches('[data-search-form]')) submitSearch(e);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAll();
  });

  // Close menus (and refresh the active-link highlight) on every route change.
  window.addEventListener('routechange', () => {
    state.activeDropdown = null;
    state.isSearchOpen = false;
    state.isOpen = false;
    document.body.style.overflow = '';
    renderAll();
  });
}
