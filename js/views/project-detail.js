import { PRODUCTS, PROJECTS } from '../data.js';
import { getProjectDetail } from '../data/projectDetails.js';
import { ROUTES } from '../lib/routes.js';
import { button, esc, icon, reveal, sectionHeader } from '../ui.js';
import { breadcrumbs } from '../components/breadcrumbs.js';
import { productCard, projectCard } from '../components/cards.js';
import { factGrid, projectBlocks } from '../components/project-media.js';

export function render({ view }) {
  const data = getProjectDetail(view.projectSlug);

  if (!data) {
    return `
      <div class="container-page flex flex-col items-center py-24 text-center">
        <h1 class="heading-2">Project not found</h1>
        ${button({ variant: 'primary', href: ROUTES.projects, className: 'mt-6', children: `${icon('ArrowLeft', 'h-4 w-4')} All projects` })}
      </div>`;
  }

  const { project, detail } = data;
  const products = detail.productSlugs.map((slug) => PRODUCTS.find((p) => p.slug === slug)).filter(Boolean);
  const moreProjects = PROJECTS.filter((p) => p.slug !== project.slug).slice(0, 3);
  const sector = project.category.charAt(0) + project.category.slice(1).toLowerCase();

  return `
    <div class="transition-page-enter">
      ${breadcrumbs(view)}

      <!-- Header -->
      <section class="container-page pb-10 pt-4">
        ${reveal(`
          <span class="eyebrow">${esc(sector)} · ${esc(project.location)}</span>
          <h1 class="heading-1 mt-3 max-w-4xl">${esc(project.name)}</h1>
          <p class="lead mt-4 max-w-2xl">${esc(detail.summary)}</p>`)}
      </section>

      <!-- Hero image + key facts -->
      <section class="container-page">
        ${reveal(
          `<div class="aspect-[4/3] overflow-hidden rounded-xl bg-surface-alt md:aspect-[21/9]">
            <img src="${esc(detail.heroImage)}" alt="${esc(project.name)}" referrerpolicy="no-referrer" class="h-full w-full object-cover">
          </div>`,
          { delay: 0.1 },
        )}
        ${reveal(factGrid(detail.facts), { delay: 0.15, className: 'mt-5' })}
      </section>

      ${projectBlocks(detail.blocks)}

      <!-- Fixtures used -->
      ${
        products.length > 0
          ? `<section class="section border-t border-border">
              <div class="container-page">
                ${sectionHeader({
                  eyebrow: 'Specified here',
                  title: 'Fixtures in this project',
                  description: 'The SYSlight fixtures used across this space.',
                  action: `<a href="${ROUTES.products}" class="link-arrow">All products ${icon('ArrowRight', 'h-4 w-4')}</a>`,
                })}
                <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  ${products.map((product, idx) => reveal(productCard(product), { delay: idx * 0.05 })).join('')}
                </div>
              </div>
            </section>`
          : ''
      }

      <!-- More projects -->
      <section class="section border-t border-border bg-void-dark">
        <div class="container-page">
          ${sectionHeader({
            eyebrow: 'Projects',
            title: "More spaces we've lit",
            action: `<a href="${ROUTES.projects}" class="link-arrow">All projects ${icon('ArrowRight', 'h-4 w-4')}</a>`,
          })}
          <div class="grid grid-cols-1 gap-x-5 gap-y-10 md:grid-cols-3">
            ${moreProjects.map((p, idx) => reveal(projectCard(p), { delay: idx * 0.08 })).join('')}
          </div>
        </div>
      </section>
    </div>`;
}
