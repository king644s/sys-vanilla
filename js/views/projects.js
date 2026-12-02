import { PROJECTS } from '../data.js';
import { ROUTES, projectPath } from '../lib/routes.js';
import { replaceQuery } from '../router.js';
import { button, esc, icon, mountComponents, reveal, sectionHeader } from '../ui.js';
import { breadcrumbs } from '../components/breadcrumbs.js';

const PROJECT_FILTERS = ['ALL', 'RESIDENTIAL', 'HOSPITALITY', 'OFFICES', 'RETAIL'];

function parseCategoryFilter(value) {
  return value && PROJECT_FILTERS.includes(value) ? value : 'ALL';
}

const titleCase = (s) => s.charAt(0) + s.slice(1).toLowerCase();

function filterTabs(activeFilter) {
  const counts = PROJECT_FILTERS.reduce((acc, filter) => {
    acc[filter] = filter === 'ALL' ? PROJECTS.length : PROJECTS.filter((p) => p.category === filter).length;
    return acc;
  }, {});

  return PROJECT_FILTERS.map((filter) => {
    const active = activeFilter === filter;
    return `
      <button role="tab" aria-selected="${active}" data-filter="${filter}"
        class="inline-flex h-9 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors ${
          active ? 'border-cream bg-cream text-void' : 'border-border-mid text-text-dim hover:border-border-high hover:text-cream'
        }">
        ${filter === 'ALL' ? 'All' : titleCase(filter)}
        <span class="text-xs ${active ? 'opacity-70' : 'text-text-ghost'}">${counts[filter]}</span>
      </button>`;
  }).join('');
}

function projectGrid(activeFilter) {
  const filtered = PROJECTS.filter((p) => activeFilter === 'ALL' || p.category === activeFilter);
  if (filtered.length === 0) {
    return `<div class="card px-6 py-20 text-center"><p class="body">No projects in this sector yet.</p></div>`;
  }
  return `
    <div class="grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
      ${filtered
        .map((project, idx) =>
          reveal(
            `<a href="${esc(projectPath(project.slug))}" class="group block" id="project-card-${esc(project.slug)}">
              <div class="relative aspect-[4/5] overflow-hidden rounded-lg bg-surface-alt">
                <img src="${esc(project.image)}" alt="${esc(project.name)}" loading="lazy" referrerpolicy="no-referrer"
                     class="h-full w-full object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.04]">
                <span class="chip absolute left-3 top-3 h-6 bg-surface">${esc(titleCase(project.category))}</span>
              </div>
              <h2 class="heading-3 mt-4 group-hover:text-gold transition-colors">${esc(project.name)}</h2>
              <p class="mt-1 flex items-center gap-1.5 text-sm text-text-dim">${icon('MapPin', 'h-3.5 w-3.5')}${esc(project.location)}</p>
            </a>`,
            { delay: idx * 0.06 },
          ),
        )
        .join('')}
    </div>`;
}

export function render({ view, search }) {
  const activeFilter = parseCategoryFilter(search.get('category'));
  return `
    <div class="transition-page-enter">
      ${breadcrumbs(view)}

      <section class="container-page pb-10 pt-4">
        ${sectionHeader({
          as: 'h1',
          eyebrow: 'Projects',
          title: "Spaces we've lit",
          description: 'Waterfront homes, hotel sanctuaries and corporate offices across India — lit with SYSlight fixtures.',
          className: '!mb-8',
        })}
        <div data-projects-filters class="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="tablist" aria-label="Filter projects by sector">${filterTabs(activeFilter)}</div>
      </section>

      <section class="container-page pb-20" data-projects-grid>${projectGrid(activeFilter)}</section>

      <section class="container-page pb-20">
        <div class="card flex flex-col gap-6 bg-surface-alt border-transparent p-8 md:flex-row md:items-center md:justify-between md:p-12">
          <div class="flex max-w-xl gap-5">
            ${icon('Building', 'mt-1 h-8 w-8 shrink-0 text-gold')}
            <div>
              <h2 class="heading-2">Feature your next project</h2>
              <p class="body mt-2">We partner with architecture and design studios to document finished spaces with professional photography and case studies.</p>
            </div>
          </div>
          ${button({ variant: 'primary', href: ROUTES.professionals, children: `Work with us ${icon('ArrowRight', 'h-4 w-4')}` })}
        </div>
      </section>
    </div>`;
}

export function mount(root) {
  const tabs = root.querySelector('[data-projects-filters]');
  const grid = root.querySelector('[data-projects-grid]');
  let active = parseCategoryFilter(new URLSearchParams(location.search).get('category'));
  // The router already revealed the initial grid; only re-mount after a filter change.
  let gridCleanup = () => {};

  const apply = (filter, { updateUrl }) => {
    active = filter;
    tabs.innerHTML = filterTabs(active);
    gridCleanup();
    grid.innerHTML = projectGrid(active);
    gridCleanup = mountComponents(grid);

    if (updateUrl) {
      const params = new URLSearchParams(location.search);
      if (active === 'ALL') params.delete('category');
      else params.set('category', active);
      replaceQuery(params);
    }
  };

  const onClick = (e) => {
    const btn = e.target.closest('[data-filter]');
    if (btn) apply(btn.dataset.filter, { updateUrl: true });
  };
  // Header/footer links such as /projects?category=RETAIL while already on this page.
  const onQuery = () => apply(parseCategoryFilter(new URLSearchParams(location.search).get('category')), { updateUrl: false });

  tabs.addEventListener('click', onClick);
  window.addEventListener('querychange', onQuery);
  return () => {
    window.removeEventListener('querychange', onQuery);
    gridCleanup();
  };
}
