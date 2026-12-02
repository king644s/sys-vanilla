import { CATEGORIES, PRODUCTS } from '../data.js';
import { getCatalogFamily } from '../data/productCatalog.js';
import { ROUTES } from '../lib/routes.js';
import { quoteHref } from '../lib/site.js';
import { replaceQuery } from '../router.js';
import { getProductCodeDisplay } from '../utils/productCodes.js';
import { buttonClasses, esc, icon } from '../ui.js';
import { breadcrumbs } from '../components/breadcrumbs.js';
import { productCard } from '../components/cards.js';
import { checkboxClass, filterChip, mobileFilterDrawer, replaceKeepingFocus } from '../components/filters.js';

function categoryData(categorySlug) {
  const category = CATEGORIES.find((cat) => cat.slug === categorySlug);
  const catalogFamily = getCatalogFamily(categorySlug);
  const matchedProducts = PRODUCTS.filter((prod) => (prod.family ?? prod.category) === categorySlug || prod.category === categorySlug);

  const catalogSections = catalogFamily?.entries.map((entry) => entry.section) ?? [];
  const productSections = Array.from(new Set(matchedProducts.map((prod) => prod.section ?? prod.subcategory).filter(Boolean)));
  const sections = catalogSections.length > 0 ? catalogSections : productSections;
  const hasSectionFilters = !catalogFamily?.flat && sections.length > 0;

  return { category, catalogFamily, matchedProducts, sections, hasSectionFilters };
}

export function render({ view }) {
  const { category } = categoryData(view.categorySlug);

  if (!category) {
    return `
      <div class="container-page flex flex-col items-center py-24 text-center">
        <h1 class="heading-2">Category not found</h1>
        <p class="body mt-2">This category may have moved. Browse the full range instead.</p>
        <a href="${ROUTES.products}" class="${buttonClasses('primary')} mt-6">All products</a>
      </div>`;
  }

  return `
    <div class="min-h-screen bg-void text-cream" data-cat>
      ${breadcrumbs(view)}

      <div class="container-page pb-6 pt-4">
        <div class="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div class="flex max-w-2xl flex-col gap-2">
            <span class="eyebrow">${category.type === 'outdoor' ? 'Outdoor lighting' : 'Indoor lighting'}</span>
            <h1 class="heading-1">${esc(category.name)}</h1>
            <p class="lead mt-1">${esc(category.description)}</p>
          </div>
          <button type="button" data-act="open-filters" data-cat-filter-btn class="${buttonClasses('secondary', 'md', 'lg:hidden self-start')}"></button>
        </div>

        <div data-cat-chips class="mt-6 flex flex-wrap items-center gap-2"></div>
      </div>

      <div class="container-page relative flex flex-col items-start gap-8 pb-16 lg:flex-row lg:gap-10">
        <aside data-component="sticky-sidebar" class="card sticky top-[calc(var(--header-height)+24px)] z-10 hidden w-72 shrink-0 self-start p-5 lg:block">
          <div data-cat-sidebar></div>
          <div class="divider my-5"></div>
          <a href="${ROUTES.products}" class="inline-flex items-center gap-1.5 text-[13px] font-medium text-text-dim hover:text-cream">${icon('ArrowLeft', 'h-3.5 w-3.5')} All categories</a>
        </aside>
        <div class="w-full min-w-0 grow" data-cat-results></div>
      </div>

      <div data-cat-drawer-slot></div>
    </div>`;
}

export function mount(root, { view, search }) {
  const host = root.querySelector('[data-cat]');
  if (!host) return; // "Category not found"

  const { category, catalogFamily, matchedProducts, sections, hasSectionFilters } = categoryData(view.categorySlug);
  const filterBtn = root.querySelector('[data-cat-filter-btn]');
  const chipsEl = root.querySelector('[data-cat-chips]');
  const sidebar = root.querySelector('[data-cat-sidebar]');
  const results = root.querySelector('[data-cat-results]');
  const drawerSlot = root.querySelector('[data-cat-drawer-slot]');

  const state = {
    selectedSections: search.getAll('section').filter(Boolean),
    searchQuery: search.get('search') ?? '',
    onlyBestsellers: search.get('bestsellers') === '1',
  };
  let firstSync = true;

  const hasActiveFilters = () => state.selectedSections.length > 0 || state.searchQuery.trim() !== '' || state.onlyBestsellers;
  const sectionCount = (name) => matchedProducts.filter((prod) => (prod.section ?? prod.subcategory) === name).length;

  const filteredProducts = () =>
    matchedProducts
      .filter((prod) => {
        if (state.selectedSections.length > 0) {
          const prodSection = prod.section ?? prod.subcategory;
          if (!prodSection || !state.selectedSections.includes(prodSection)) return false;
        }
        if (state.onlyBestsellers && !prod.isBestseller) return false;

        if (state.searchQuery.trim()) {
          const q = state.searchQuery.trim().toLowerCase();
          const codes = getProductCodeDisplay(prod) ?? '';
          const haystack = [prod.name, prod.slug, prod.section, prod.subcategory, prod.seriesName, prod.skuPrefix, codes]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => Number(Boolean(b.isBestseller)) - Number(Boolean(a.isBestseller)));

  const sidebarMarkup = () => `
    <div class="flex flex-col gap-6 text-cream">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-2">${icon('SlidersHorizontal', 'h-4 w-4 text-text-dim')}<span class="text-base font-semibold">Filters</span></div>
        ${
          hasActiveFilters()
            ? `<button type="button" data-fid="reset" data-act="reset" class="inline-flex items-center gap-1 text-[13px] font-medium text-gold hover:underline">${icon('RotateCcw', 'h-3 w-3')} Reset</button>`
            : ''
        }
      </div>

      <div class="relative">
        ${icon('Search', 'pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-ghost')}
        <input type="search" data-fid="search" data-input="search" value="${esc(state.searchQuery)}" placeholder="${esc(`Search ${category.name ?? 'series'}`)}" aria-label="Search this category" class="field pl-9 pr-9">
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

      ${
        hasSectionFilters
          ? `<div class="divider"></div>
             <div class="flex flex-col gap-1">
               <span class="eyebrow mb-1 text-text-dim">Sections</span>

               <button type="button" data-fid="all-sections" data-act="all-sections"
                 class="-mx-2 flex items-center justify-between rounded-sm px-2 py-2 text-left text-sm transition-colors ${
                   state.selectedSections.length === 0 ? 'bg-accent-soft font-semibold text-gold' : 'text-text-dim hover:bg-surface-alt hover:text-cream'
                 }">
                 <span>All sections</span>
                 <span class="text-xs text-text-ghost">${matchedProducts.length}</span>
               </button>

               ${sections
                 .map((section) => {
                   const isSelected = state.selectedSections.includes(section);
                   const entry = catalogFamily?.entries.find((item) => item.section === section);
                   return `
                   <button type="button" data-fid="sec:${esc(section)}" data-act="toggle-section" data-section="${esc(section)}" aria-pressed="${isSelected}"
                     class="flex items-center justify-between gap-2 py-1.5 text-left text-[13px] transition-colors ${
                       isSelected ? 'font-medium text-cream' : 'text-text-dim hover:text-cream'
                     }">
                     <span class="flex min-w-0 items-center gap-2">
                       <span class="${checkboxClass(isSelected)}">${icon('Check', 'h-3 w-3')}</span>
                       <span class="truncate">${entry ? `<span class="text-text-ghost">${esc(entry.seriesName)} · </span>${esc(section)}` : esc(section)}</span>
                     </span>
                     <span class="shrink-0 text-xs text-text-ghost">${sectionCount(section)}</span>
                   </button>`;
                 })
                 .join('')}
             </div>`
          : ''
      }
    </div>`;

  const chipsMarkup = (shown) => {
    const parts = [
      `<span class="mr-2 text-sm text-text-dim">Showing ${shown} of ${matchedProducts.length} fixtures</span>`,
      ...state.selectedSections.map((section) =>
        filterChip(section, `data-act="toggle-section" data-section="${esc(section)}"`, `Remove ${section}`),
      ),
    ];
    if (state.searchQuery.trim()) parts.push(filterChip(`“${state.searchQuery.trim()}”`, 'data-act="clear-search"', 'Clear search'));
    if (state.onlyBestsellers) parts.push(filterChip('Bestsellers', 'data-act="remove-best"', 'Remove bestsellers filter'));
    if (hasActiveFilters()) {
      parts.push(
        `<button type="button" data-act="reset" class="ml-1 text-[13px] font-medium text-text-dim underline-offset-4 hover:text-cream hover:underline">Clear all</button>`,
      );
    }
    return parts.join('');
  };

  const grid = (products) =>
    `<div class="grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 xl:grid-cols-3">${products.map((prod) => `<div class="h-full">${productCard(prod)}</div>`).join('')}</div>`;

  const resultsMarkup = (products) => {
    if (matchedProducts.length === 0) {
      return `
        <div class="card flex flex-col items-center px-6 py-20 text-center">
          <h2 class="heading-3">This range is being updated</h2>
          <p class="body mt-2 max-w-sm">We're finalising specifications for this series. Ask our design desk for details and availability.</p>
          <a href="${esc(quoteHref(category.name))}" class="${buttonClasses('primary')} mt-6">Ask the design desk</a>
        </div>`;
    }
    if (products.length === 0) {
      return `
        <div class="card flex flex-col items-center px-6 py-20 text-center">
          ${icon('Search', 'h-8 w-8 text-text-ghost')}
          <h2 class="heading-3 mt-4">No fixtures match those filters</h2>
          <button type="button" data-act="reset" class="${buttonClasses('primary')} mt-6">Clear filters</button>
        </div>`;
    }

    const groups = products.reduce((acc, product) => {
      const key = product.section ?? product.subcategory ?? 'General';
      (acc[key] ??= []).push(product);
      return acc;
    }, {});
    const showGrouped =
      hasSectionFilters && state.selectedSections.length !== 1 && !state.searchQuery.trim() && Object.keys(groups).length > 1;

    if (!showGrouped) return grid(products);

    return `
      <div class="flex flex-col gap-14">
        ${Object.entries(groups)
          .map(
            ([subcategory, items]) => `
          <div>
            <div class="mb-6 flex items-end justify-between gap-4 border-b border-border pb-4">
              <div>
                <h2 class="heading-3 text-2xl md:text-[1.75rem]">${esc(subcategory)}</h2>
                <p class="mt-1 text-sm text-text-ghost">${items.length} ${items.length === 1 ? 'fixture' : 'fixtures'}</p>
              </div>
              <button type="button" data-act="toggle-section" data-section="${esc(subcategory)}" class="hidden text-[13px] font-semibold text-gold hover:underline sm:inline-flex">Show only this section</button>
            </div>
            ${grid(items)}
          </div>`,
          )
          .join('')}
      </div>`;
  };

  const syncUrl = () => {
    const params = new URLSearchParams();
    if (state.searchQuery) params.set('search', state.searchQuery);
    for (const section of state.selectedSections) params.append('section', section);
    if (state.onlyBestsellers) params.set('bestsellers', '1');
    replaceQuery(params);
  };

  const sync = () => {
    const products = filteredProducts();
    filterBtn.innerHTML = `${icon('SlidersHorizontal', 'h-4 w-4')} Filters${hasActiveFilters() ? ' · active' : ''}`;
    chipsEl.innerHTML = chipsMarkup(products.length);
    replaceKeepingFocus(sidebar, sidebarMarkup());
    replaceKeepingFocus(results, resultsMarkup(products));

    const drawerContent = drawerSlot.querySelector('[data-drawer-content]');
    if (drawerContent) {
      replaceKeepingFocus(drawerContent, sidebarMarkup());
      drawerSlot.querySelector('[data-drawer-count]').textContent = `Show ${products.length} results`;
    }
    if (!firstSync) syncUrl();
    firstSync = false;
  };

  const toggleSection = (name) => {
    state.selectedSections = state.selectedSections.includes(name)
      ? state.selectedSections.filter((s) => s !== name)
      : [...state.selectedSections, name];
    sync();
  };

  const onClick = (e) => {
    const target = e.target.closest('[data-act]');
    if (!target) return;
    switch (target.dataset.act) {
      case 'reset':
        state.selectedSections = [];
        state.searchQuery = '';
        state.onlyBestsellers = false;
        return sync();
      case 'clear-search':
        state.searchQuery = '';
        return sync();
      case 'remove-best':
        state.onlyBestsellers = false;
        return sync();
      case 'all-sections':
        state.selectedSections = [];
        return sync();
      case 'toggle-section':
        return toggleSection(target.dataset.section);
      case 'open-filters':
        drawerSlot.innerHTML = mobileFilterDrawer('mobile-category-filter-drawer', sidebarMarkup(), filteredProducts().length);
        return;
      case 'close-filters':
        drawerSlot.innerHTML = '';
        return;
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

  root.addEventListener('click', onClick);
  root.addEventListener('input', onInput);
  root.addEventListener('change', onChange);
  sync();
}
