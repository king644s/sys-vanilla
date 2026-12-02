import { CATEGORIES, PRODUCTS, PROJECTS } from '../data.js';
import { ROUTES, categoryPath, productPath, projectPath } from '../lib/routes.js';
import { icon } from '../icons.js';
import { esc } from '../ui.js';

const categoryName = (slug) => CATEGORIES.find((c) => c.slug === slug)?.name ?? slug;
const productName = (slug) => PRODUCTS.find((p) => p.slug === slug)?.name ?? slug;

/** Breadcrumb trail for a page view (nothing on the home page). */
export function breadcrumbs(view) {
  if (view.type === 'home') return '';

  const crumbs = [{ label: 'Home', href: ROUTES.home }];

  switch (view.type) {
    case 'about':
      crumbs.push({ label: 'About', href: ROUTES.about, isLast: true });
      break;
    case 'products':
      crumbs.push({ label: 'Products', href: ROUTES.products, isLast: true });
      break;
    case 'product-category':
      crumbs.push({ label: 'Products', href: ROUTES.products });
      crumbs.push({ label: categoryName(view.categorySlug), href: categoryPath(view.categorySlug), isLast: true });
      break;
    case 'product-detail': {
      const product = PRODUCTS.find((p) => p.slug === view.productSlug);
      crumbs.push({ label: 'Products', href: ROUTES.products });
      if (product) crumbs.push({ label: categoryName(product.category), href: categoryPath(product.category) });
      crumbs.push({ label: productName(view.productSlug), href: productPath(view.productSlug), isLast: true });
      break;
    }
    case 'smart-lights':
      crumbs.push({ label: 'Smart Lights', href: ROUTES.smartLights, isLast: true });
      break;
    case 'home-automation':
      crumbs.push({ label: 'Home Automation', href: ROUTES.homeAutomation, isLast: true });
      break;
    case 'projects':
      crumbs.push({ label: 'Projects', href: ROUTES.projects, isLast: true });
      break;
    case 'project-detail': {
      const project = PROJECTS.find((p) => p.slug === view.projectSlug);
      crumbs.push({ label: 'Projects', href: ROUTES.projects });
      crumbs.push({ label: project ? project.name : view.projectSlug, href: projectPath(view.projectSlug), isLast: true });
      break;
    }
    case 'professionals':
      crumbs.push({ label: 'For Professionals', href: ROUTES.professionals, isLast: true });
      break;
    case 'contact':
      crumbs.push({ label: 'Contact', href: ROUTES.contact, isLast: true });
      break;
    default:
      break;
  }

  const items = crumbs
    .map(
      (crumb, index) => `
      <li class="flex items-center gap-1.5">
        ${index > 0 ? icon('ChevronRight', 'h-3.5 w-3.5 shrink-0') : ''}
        ${
          crumb.isLast
            ? `<span class="font-medium text-cream" aria-current="page">${esc(crumb.label)}</span>`
            : `<a href="${esc(crumb.href)}" class="hover:text-cream transition-colors">${esc(crumb.label)}</a>`
        }
      </li>`,
    )
    .join('');

  return `
    <div class="container-page pt-6 pb-2">
      <nav aria-label="Breadcrumb" id="navigation-breadcrumbs-bar">
        <ol class="flex flex-wrap items-center gap-1.5 text-[13px] text-text-ghost">${items}</ol>
      </nav>
    </div>`;
}
