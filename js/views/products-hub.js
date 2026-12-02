import { CATEGORIES, PRODUCTS } from '../data.js';
import { CATALOG_FAMILIES } from '../data/productCatalog.js';
import { HEADER_SEARCH_EVENT, quoteHref } from '../lib/site.js';
import { replaceQuery } from '../router.js';
import { buttonClasses, esc, icon } from '../ui.js';
import { breadcrumbs } from '../components/breadcrumbs.js';
import { productCard } from '../components/cards.js';
import { checkboxClass, filterChip, mobileFilterDrawer, replaceKeepingFocus } from '../components/filters.js';

const FILTER_CATALOG = CATALOG_FAMILIES.filter((family) => family.slug !== 'decorative').map((family) => ({
  slug: family.slug,
  name: family.name,
  flat: family.flat ?? false,
  subcategories: family.entries.map((entry) => entry.section),
}));

const findFamilyForSection = (sectionName) => FILTER_CATALOG.find((cat) => cat.subcategories.includes(sectionName));

function parseSelectedSections(searchParams) {
  const result = {};
  const categoryHint = searchParams.get('category');

  for (const raw of searchParams.getAll('section')) {
    const sep = raw.indexOf('::');
    const familySlug =
      sep > 0
        ? raw.slice(0, sep)
        : (findFamilyForSection(raw)?.slug ??
          (categoryHint && FILTER_CATALOG.some((cat) => cat.slug === categoryHint && !cat.flat) ? categoryHint : undefined));
    const sectionName = sep > 0 ? raw.slice(sep + 2) : raw;

    if (!familySlug || !sectionName) continue;
    if (!result[familySlug]) result[familySlug] = [];
    if (!result[familySlug].includes(sectionName)) result[familySlug].push(sectionName);
  }
  return result;
}

function parseSelectedCategory(searchParams) {
  const category = searchParams.get('category');
  if (!category) return null;
  const family = FILTER_CATALOG.find((cat) => cat.slug === category);
  if (family && !family.flat) return null;
  return category;
}

const isIndoorProduct = (categorySlug) => CATEGORIES.find((c) => c.slug === categorySlug)?.type === 'indoor';

const getCategoryDisplayName = (slug) =>
  CATALOG_FAMILIES.find((f) => f.slug === slug)?.name ?? CATEGORIES.find((c) => c.slug === slug)?.name ?? slug.replace(/-/g, ' ');

const getProductFamily = (categorySlug) => PRODUCTS.filter((p) => (p.family ?? p.category) === categorySlug).length;
const getSectionCount = (familySlug, sectionName) =>
  PRODUCTS.filter((p) => (p.family ?? p.category) === familySlug && (p.section ?? p.subcategory) === sectionName).length;
const getIndoorProductCount = () => PRODUCTS.filter((p) => isIndoorProduct(p.family ?? p.category)).length;

export function render({ view, search }) {
  return `
    <div class="min-h-screen bg-void text-cream" data-hub>
      ${breadcrumbs(view)}

      <div class="container-page pb-6 pt-4">
        <div class="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div class="flex flex-col gap-2">
            <h1 data-hub-heading class="heading-1"></h1>
            <p data-hub-count class="text-sm text-text-dim"></p>
          </div>
          <button type="button" data-act="open-filters" data-hub-filter-btn class="${buttonClasses('secondary', 'md', 'lg:hidden self-start')}"></button>
        </div>

        <div data-hub-chips-wrap class="grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none grid-rows-[0fr] opacity-0 pointer-events-none">
          <div class="overflow-hidden"><div data-hub-chips class="flex flex-wrap items-center gap-2 pt-5"></div></div>
        </div>
      </div>

      <div class="container-page relative flex flex-col items-start gap-8 pb-16 lg:flex-row lg:gap-10">
        <aside data-component="sticky-sidebar" data-hub-sidebar class="card sticky top-[calc(var(--header-height)+24px)] z-10 hidden w-72 shrink-0 self-start p-5 lg:block"></aside>
        <div class="w-full min-w-0 grow" data-hub-results></div>
      </div>

      <div data-hub-drawer-slot></div>

      <section class="border-t border-border bg-void-dark">
        <div class="container-page grid grid-cols-1 gap-8 py-14 md:grid-cols-3">
          ${[
            { icon: 'Award', title: 'CRI 92+ guaranteed', body: 'Every listed fixture uses chips that render fabrics, stone and finishes in their true colours.' },
            { icon: 'FileText', title: 'Photometrics and Dialux', body: 'Ask our design desk for IES files, drawings and Dialux calculations for your project.' },
            { icon: 'Bluetooth', title: 'Smart-ready drivers', body: 'Configure phase-cut, 0/1–10V, DALI or Casambi Bluetooth control to suit your installation.' },
          ]
            .map(
              (f) => `
            <div class="flex gap-4">
              <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-accent-soft text-gold">${icon(f.icon, 'h-5 w-5')}</span>
              <div>
                <h3 class="card-title">${esc(f.title)}</h3>
                <p class="mt-1 text-sm leading-relaxed text-text-dim">${esc(f.body)}</p>
              </div>
            </div>`,
            )
            .join('')}
        </div>
      </section>
    </div>`;
}

export function mount(root, { search }) {
  const q = (sel) => root.querySelector(sel);
  const heading = q('[data-hub-heading]');
  const countEl = q('[data-hub-count]');
  const filterBtn = q('[data-hub-filter-btn]');
  const chipsWrap = q('[data-hub-chips-wrap]');
  const chipsEl = q('[data-hub-chips]');
  const sidebar = q('[data-hub-sidebar]');
  const results = q('[data-hub-results]');
  const drawerSlot = q('[data-hub-drawer-slot]');

  /* ── state ── */
  const state = {
    searchQuery: search.get('search') ?? '',
    selectedCategory: parseSelectedCategory(search),
    selectedSectionsByFamily: parseSelectedSections(search),
    onlyBestsellers: search.get('bestsellers') === '1',
    isMobileFiltersOpen: false,
    openCategories: Object.fromEntries(
      FILTER_CATALOG.map((cat) => [cat.slug, Boolean(parseSelectedSections(search)[cat.slug]?.length)]),
    ),
  };
  let visibleHeading = null;
  let headingTween = null;
  let firstSync = true;

  /* ── derived ── */
  const selectedSectionEntries = () =>
    Object.entries(state.selectedSectionsByFamily).flatMap(([familySlug, sections]) => sections.map((section) => ({ familySlug, section })));

  const familiesWithSections = () => Object.keys(state.selectedSectionsByFamily).filter((slug) => (state.selectedSectionsByFamily[slug] ?? []).length > 0);

  const filteredProducts = () => {
    const entries = selectedSectionEntries();
    return PRODUCTS.filter((prod) => {
      if (!isIndoorProduct(prod.family ?? prod.category)) return false;

      if (state.searchQuery) {
        const s = state.searchQuery.toLowerCase();
        const matches =
          prod.name.toLowerCase().includes(s) ||
          prod.seriesName?.toLowerCase().includes(s) ||
          prod.section?.toLowerCase().includes(s) ||
          prod.skuPrefix?.toLowerCase().includes(s) ||
          prod.shortSpec.toLowerCase().includes(s) ||
          prod.description.toLowerCase().includes(s);
        if (!matches) return false;
      }

      if (state.selectedCategory || entries.length > 0) {
        const prodFamily = prod.family ?? prod.category;
        const prodSection = prod.section ?? prod.subcategory;
        const matchesFlatCategory = state.selectedCategory === prodFamily;
        const matchesSection = entries.some((entry) => entry.familySlug === prodFamily && entry.section === prodSection);
        if (!matchesFlatCategory && !matchesSection) return false;
      }

      if (state.onlyBestsellers && !prod.isBestseller) return false;
      return true;
    }).sort((a, b) => Number(Boolean(b.isBestseller)) - Number(Boolean(a.isBestseller)));
  };

  const hasActiveFilters = () =>
    state.searchQuery !== '' || state.selectedCategory !== null || selectedSectionEntries().length > 0 || state.onlyBestsellers;

  const listingHeading = () => {
    const families = familiesWithSections();
    const slug = families.length === 1 ? families[0] : families.length === 0 ? state.selectedCategory : null;
    return slug ? getCategoryDisplayName(slug) : 'All products';
  };

  /* ── markup ── */
  const sidebarMarkup = () => {
    const active = hasActiveFilters();
    const rows = FILTER_CATALOG.map((cat) => {
      const matchCount = getProductFamily(cat.slug);
      const catalogFamily = CATALOG_FAMILIES.find((f) => f.slug === cat.slug);

      if (cat.flat) {
        const isSelected = state.selectedCategory === cat.slug;
        return `
          <button type="button" data-fid="flat:${esc(cat.slug)}" data-act="select-flat" data-slug="${esc(cat.slug)}" aria-pressed="${isSelected}"
            class="-mx-2 flex items-center justify-between rounded-sm px-2 py-2 text-left text-sm transition-colors ${
              isSelected ? 'bg-accent-soft font-semibold text-gold' : 'text-text-dim hover:bg-surface-alt hover:text-cream'
            }">
            <span>${esc(cat.name)}</span>
            <span class="text-xs text-text-ghost">${matchCount}</span>
          </button>`;
      }

      const selectedInFamily = state.selectedSectionsByFamily[cat.slug] ?? [];
      const hasFamilySelection = selectedInFamily.length > 0;
      const isExpanded = Boolean(state.openCategories[cat.slug]);

      return `
        <div class="flex flex-col" data-family="${esc(cat.slug)}">
          <button type="button" data-fid="cat:${esc(cat.slug)}" data-act="toggle-cat" data-slug="${esc(cat.slug)}" aria-expanded="${isExpanded}"
            class="-mx-2 flex items-center justify-between rounded-sm px-2 py-2 text-left text-sm transition-colors ${
              hasFamilySelection ? 'font-semibold text-gold' : 'text-text-dim hover:bg-surface-alt hover:text-cream'
            } ${isExpanded && !hasFamilySelection ? 'text-cream' : ''}">
            <span class="flex items-center gap-1.5">
              ${icon('ChevronRight', `h-3.5 w-3.5 text-text-ghost transition-transform duration-300 ${isExpanded ? 'rotate-90' : ''}`)}
              ${esc(cat.name)}
            </span>
            <span class="text-xs text-text-ghost">${hasFamilySelection ? `${selectedInFamily.length} selected` : matchCount}</span>
          </button>

          <div data-cat-panel class="grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
            isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
          }">
            <div class="overflow-hidden">
              <div class="ml-[7px] flex flex-col gap-0.5 border-l border-border pb-2 pl-4 pt-1">
                ${cat.subcategories
                  .map((sub) => {
                    const isSubSelected = selectedInFamily.includes(sub);
                    const subCount = getSectionCount(cat.slug, sub);
                    const entry = catalogFamily?.entries.find((e) => e.section === sub);
                    return `
                    <button type="button" data-fid="sub:${esc(cat.slug)}::${esc(sub)}" data-act="select-sub" data-slug="${esc(cat.slug)}" data-sub="${esc(sub)}" aria-pressed="${isSubSelected}"
                      class="flex items-center justify-between gap-2 py-1.5 text-left text-[13px] transition-colors ${
                        isSubSelected ? 'font-medium text-cream' : 'text-text-dim hover:text-cream'
                      }">
                      <span class="flex min-w-0 items-center gap-2">
                        <span class="${checkboxClass(isSubSelected)}">${icon('Check', 'h-3 w-3')}</span>
                        <span class="truncate">${entry ? `<span class="text-text-ghost">${esc(entry.seriesName)} · </span>${esc(sub)}` : esc(sub)}</span>
                      </span>
                      <span class="shrink-0 text-xs text-text-ghost">${subCount}</span>
                    </button>`;
                  })
                  .join('')}
              </div>
            </div>
          </div>
        </div>`;
    }).join('');

    return `
      <div class="flex flex-col gap-6 text-cream">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2">${icon('SlidersHorizontal', 'h-4 w-4 text-text-dim')}<span class="text-base font-semibold">Filters</span></div>
          ${
            active
              ? `<button type="button" data-fid="reset" data-act="reset" class="inline-flex items-center gap-1 text-[13px] font-medium text-gold hover:underline">${icon('RotateCcw', 'h-3 w-3')} Reset</button>`
              : ''
          }
        </div>

        <div class="relative">
          ${icon('Search', 'pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-ghost')}
          <input type="search" data-fid="search" data-input="search" value="${esc(state.searchQuery)}" placeholder="Name, series or code" aria-label="Search products" class="field pl-9 pr-9">
          ${
            state.searchQuery
              ? `<button type="button" data-fid="clear-search" data-act="clear-search" aria-label="Clear search" class="absolute right-3 top-1/2 -translate-y-1/2 text-text-ghost hover:text-cream">${icon('X', 'h-3.5 w-3.5')}</button>`
              : ''
          }
        </div>

        <label class="flex cursor-pointer select-none items-center gap-2.5 text-sm text-text-dim hover:text-cream">
          <input type="checkbox" data-fid="best" data-input="best" ${state.onlyBestsellers ? 'checked' : ''} class="sr-only">
          <span class="${checkboxClass(state.onlyBestsellers)}">${icon('Award', 'h-2.5 w-2.5')}</span>
          Bestsellers only
        </label>

        <div class="divider"></div>

        <div class="flex flex-col gap-2">
          <div class="mb-1 flex items-baseline justify-between">
            <span class="eyebrow text-text-dim">Indoor lighting</span>
            <span class="text-xs text-text-ghost">${getIndoorProductCount()} fixtures</span>
          </div>
          <div class="flex flex-col">${rows}</div>
        </div>
      </div>`;
  };

  const chipsMarkup = () => {
    const parts = [];
    if (state.selectedCategory) {
      parts.push(filterChip(getCategoryDisplayName(state.selectedCategory), 'data-act="remove-category"', 'Remove category filter'));
    }
    for (const { familySlug, section } of selectedSectionEntries()) {
      parts.push(
        filterChip(section, `data-act="select-sub" data-slug="${esc(familySlug)}" data-sub="${esc(section)}"`, `Remove ${section} filter`),
      );
    }
    if (state.searchQuery) parts.push(filterChip(`“${state.searchQuery}”`, 'data-act="clear-search"', 'Clear search'));
    if (state.onlyBestsellers) parts.push(filterChip('Bestsellers', 'data-act="remove-best"', 'Remove bestsellers filter'));
    parts.push(
      `<button type="button" data-act="reset" class="ml-1 text-[13px] font-medium text-text-dim underline-offset-4 hover:text-cream hover:underline">Clear all</button>`,
    );
    return parts.join('');
  };

  const resultsMarkup = (products) =>
    products.length > 0
      ? `<div class="grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 xl:grid-cols-3">
           ${products.map((prod) => `<div class="h-full">${productCard(prod)}</div>`).join('')}
         </div>`
      : `<div class="card flex flex-col items-center px-6 py-20 text-center">
           ${icon('Search', 'h-8 w-8 text-text-ghost')}
           <h2 class="heading-3 mt-4">No fixtures match those filters</h2>
           <p class="body mt-2 max-w-sm">Try removing a filter or searching by series name. Our design desk can also configure custom specifications.</p>
           <div class="mt-6 flex flex-wrap justify-center gap-3">
             <button type="button" data-act="reset" class="${buttonClasses('primary')}">Clear filters</button>
             <a href="${esc(quoteHref())}" class="${buttonClasses('secondary')}">Ask our team</a>
           </div>
         </div>`;

  /* ── heading (fades between titles, as the original did with GSAP) ── */
  const syncHeading = () => {
    const next = listingHeading();
    if (visibleHeading === null) {
      visibleHeading = next;
      heading.textContent = next;
      return;
    }
    if (next === visibleHeading) return;

    const gsap = window.gsap;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    headingTween?.kill();
    if (reduce || !gsap) {
      visibleHeading = next;
      heading.textContent = next;
      gsap?.set(heading, { autoAlpha: 1, y: 0 });
      return;
    }
    const tl = gsap.timeline();
    tl.to(heading, { autoAlpha: 0, y: 8, duration: 0.2, ease: 'power2.in' });
    tl.add(() => {
      visibleHeading = next;
      heading.textContent = next;
    });
    tl.to(heading, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power3.out' });
    headingTween = tl;
  };

  /* ── sync everything to state ── */
  const sync = ({ updateUrl = true } = {}) => {
    const products = filteredProducts();
    const active = hasActiveFilters();

    syncHeading();
    countEl.textContent = `${products.length} ${products.length === 1 ? 'fixture' : 'fixtures'}${
      active ? (products.length === 1 ? ' matches your filters' : ' match your filters') : ' in the indoor range'
    }`;
    filterBtn.innerHTML = `${icon('SlidersHorizontal', 'h-4 w-4')} Filters${active ? ' · active' : ''}`;

    chipsEl.innerHTML = chipsMarkup();
    chipsWrap.classList.toggle('grid-rows-[1fr]', active);
    chipsWrap.classList.toggle('opacity-100', active);
    chipsWrap.classList.toggle('grid-rows-[0fr]', !active);
    chipsWrap.classList.toggle('opacity-0', !active);
    chipsWrap.classList.toggle('pointer-events-none', !active);

    replaceKeepingFocus(sidebar, sidebarMarkup());
    replaceKeepingFocus(results, resultsMarkup(products));

    const drawerContent = drawerSlot.querySelector('[data-drawer-content]');
    if (drawerContent) {
      replaceKeepingFocus(drawerContent, sidebarMarkup());
      drawerSlot.querySelector('[data-drawer-count]').textContent = `Show ${products.length} results`;
    }

    if (updateUrl && !firstSync) syncUrl();
    firstSync = false;
  };

  const syncUrl = () => {
    const params = new URLSearchParams();
    const families = familiesWithSections();

    if (state.searchQuery) params.set('search', state.searchQuery);
    if (state.selectedCategory) params.set('category', state.selectedCategory);
    else if (families.length === 1) params.set('category', families[0]);

    for (const familySlug of families) {
      for (const section of state.selectedSectionsByFamily[familySlug] ?? []) {
        params.append('section', families.length === 1 && !state.selectedCategory ? section : `${familySlug}::${section}`);
      }
    }
    if (state.onlyBestsellers) params.set('bestsellers', '1');
    replaceQuery(params);
  };

  /* ── actions ── */
  const selectSubcategory = (catSlug, subName) => {
    const current = state.selectedSectionsByFamily[catSlug] ?? [];
    const next = current.includes(subName) ? current.filter((s) => s !== subName) : [...current, subName];
    if (next.length === 0) delete state.selectedSectionsByFamily[catSlug];
    else state.selectedSectionsByFamily[catSlug] = next;
    state.openCategories[catSlug] = true;
    sync();
  };

  const reset = () => {
    state.searchQuery = '';
    state.selectedCategory = null;
    state.selectedSectionsByFamily = {};
    state.onlyBestsellers = false;
    sync();
  };

  const openDrawer = () => {
    state.isMobileFiltersOpen = true;
    drawerSlot.innerHTML = mobileFilterDrawer('mobile-filter-drawer', sidebarMarkup(), filteredProducts().length);
  };
  const closeDrawer = () => {
    state.isMobileFiltersOpen = false;
    drawerSlot.innerHTML = '';
  };

  const toggleCategoryAccordion = (btn) => {
    const slug = btn.dataset.slug;
    state.openCategories[slug] = !state.openCategories[slug];
    const open = state.openCategories[slug];
    // Toggle in place (instead of re-rendering) so the open/close animation plays.
    root.querySelectorAll(`[data-family="${CSS.escape(slug)}"]`).forEach((family) => {
      const trigger = family.querySelector('[data-act="toggle-cat"]');
      trigger.setAttribute('aria-expanded', String(open));
      trigger.querySelector('svg').classList.toggle('rotate-90', open);
      trigger.classList.toggle('text-cream', open && !(state.selectedSectionsByFamily[slug]?.length > 0));
      const panel = family.querySelector('[data-cat-panel]');
      panel.classList.toggle('grid-rows-[1fr]', open);
      panel.classList.toggle('opacity-100', open);
      panel.classList.toggle('grid-rows-[0fr]', !open);
      panel.classList.toggle('opacity-0', !open);
    });
  };

  const onClick = (e) => {
    const target = e.target.closest('[data-act]');
    if (!target) return;
    switch (target.dataset.act) {
      case 'reset':
        return reset();
      case 'clear-search':
        state.searchQuery = '';
        return sync();
      case 'remove-best':
        state.onlyBestsellers = false;
        return sync();
      case 'remove-category':
        state.selectedCategory = null;
        return sync();
      case 'select-flat':
        state.selectedCategory = state.selectedCategory === target.dataset.slug ? null : target.dataset.slug;
        return sync();
      case 'select-sub':
        return selectSubcategory(target.dataset.slug, target.dataset.sub);
      case 'toggle-cat':
        return toggleCategoryAccordion(target);
      case 'open-filters':
        return openDrawer();
      case 'close-filters':
        return closeDrawer();
      default:
    }
  };

  const onInput = (e) => {
    if (e.target.dataset.input === 'search') {
      state.searchQuery = e.target.value;
      sync();
    }
  };
  const onChange = (e) => {
    if (e.target.dataset.input === 'best') {
      state.onlyBestsellers = e.target.checked;
      sync();
    }
  };
  // Pick up searches submitted from the header while this page is already open.
  const onHeaderSearch = (e) => {
    state.searchQuery = e.detail;
    sync();
  };

  root.addEventListener('click', onClick);
  root.addEventListener('input', onInput);
  root.addEventListener('change', onChange);
  window.addEventListener(HEADER_SEARCH_EVENT, onHeaderSearch);

  sync({ updateUrl: false });

  return () => window.removeEventListener(HEADER_SEARCH_EVENT, onHeaderSearch);
}
