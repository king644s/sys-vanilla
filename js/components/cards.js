// Card components: ProductCard, CategoryCard, ProjectCard.

import { categoryPath, productPath, projectPath } from '../lib/routes.js';
import { getProductListingImage, getProductImageZoomClass } from '../utils/productAssets.js';
import { getProductCodeDisplay } from '../utils/productCodes.js';
import { getProductWattageDisplay } from '../utils/productWattage.js';
import { esc, icon, progressiveImage } from '../ui.js';

export function productCard(product) {
  const href = productPath(product.slug);
  const listingImage = getProductListingImage(product);
  const productCodes = getProductCodeDisplay(product);
  const wattage = getProductWattageDisplay(product);
  const imageZoomClass = getProductImageZoomClass(product, 'card');

  return `
    <a href="${esc(href)}" class="group card card-interactive flex h-full flex-col overflow-hidden" id="product-card-${esc(product.id)}">
      <div class="relative m-2 mb-0 aspect-square overflow-hidden rounded-md bg-surface-alt">
        <div class="product-image-halo" aria-hidden="true"></div>
        <div class="absolute inset-0 z-[1] flex items-center justify-center p-8">
          ${progressiveImage({
            thumbnailSrc: listingImage.thumbnail,
            fullSrc: listingImage.full,
            alt: product.name,
            loading: 'lazy',
            className: `max-h-full max-w-full h-auto w-auto object-contain object-center transition-transform duration-700 ease-out-expo group-hover:scale-[1.04] ${imageZoomClass}`,
          })}
        </div>

        ${product.isBestseller ? '<span class="chip chip-accent absolute left-3 top-3 z-10 h-6 bg-surface">Bestseller</span>' : ''}

        <span class="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-surface text-cream opacity-0 shadow-subtle transition-all duration-300 group-hover:opacity-100">
          ${icon('ArrowUpRight', 'h-4 w-4')}
        </span>
      </div>

      <div class="flex flex-1 flex-col gap-1.5 p-card-md">
        ${productCodes ? `<span class="font-mono text-xs text-text-dim line-clamp-1">${esc(productCodes)}</span>` : ''}
        <h3 class="heading-3 line-clamp-2 group-hover:text-gold transition-colors">${esc(product.name)}</h3>
        <p class="mt-auto pt-2 text-sm text-text-dim">${
          wattage ? `<span class="text-text-ghost">Available in </span>${esc(wattage)}` : ' '
        }</p>
      </div>
    </a>`;
}

function orbitShape(slug) {
  switch (slug) {
    case 'cob-spotlight':
      return 'spotlight';
    case 'magnetic-track':
      return 'track';
    case 'downlight-panel':
      return 'deep';
    case 'profile-light':
    case 'hanging-profile-light':
      return 'linear';
    case 'surface':
      return 'spotlight';
    default:
      return 'bollard';
  }
}

export function categoryCard(category) {
  return `
    <a href="${esc(categoryPath(category.slug))}" class="group card card-interactive flex h-full flex-col overflow-hidden" id="category-card-${esc(category.slug)}" data-orbit-host>
      <div class="relative m-2 mb-0 h-[220px] overflow-hidden rounded-md bg-surface-alt">
        ${
          category.has3D
            ? `<div class="absolute inset-0 flex items-center justify-center">
                 <div data-component="product-orbit" data-shape="${orbitShape(category.slug)}" class="relative h-full w-full pointer-events-none overflow-hidden"></div>
               </div>`
            : `<div class="absolute inset-0 flex items-center justify-center p-8">
                 <img src="${esc(category.image)}" alt="${esc(category.name)}" loading="lazy" referrerpolicy="no-referrer"
                      class="max-h-full max-w-full h-auto w-auto object-contain object-center transition-transform duration-700 ease-out-expo group-hover:scale-105">
               </div>`
        }
        <span class="chip absolute right-3 top-3 h-6 bg-surface">${category.count} fixtures</span>
      </div>

      <div class="flex flex-1 flex-col gap-2 p-card-lg">
        <h3 class="heading-3 group-hover:text-gold transition-colors">${esc(category.name)}</h3>
        <p class="flex-1 text-sm leading-relaxed text-text-dim">${esc(category.description)}</p>
        <span class="link-arrow mt-3">View range ${icon('ArrowRight', 'h-4 w-4')}</span>
      </div>
    </a>`;
}

/** Portrait project card linking to the project's case-study page. */
export function projectCard(project, { headingLevel = 'h3' } = {}) {
  return `
    <a href="${esc(projectPath(project.slug))}" class="group block" id="project-card-${esc(project.slug)}">
      <div class="aspect-[4/5] overflow-hidden rounded-lg bg-surface-alt">
        <img src="${esc(project.image)}" alt="${esc(project.name)}" loading="lazy" referrerpolicy="no-referrer"
             class="h-full w-full object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.04]">
      </div>
      <div class="flex items-start justify-between gap-4 pt-4">
        <div>
          <p class="eyebrow text-text-ghost">${esc(project.category.toLowerCase())}</p>
          <${headingLevel} class="heading-3 mt-1 group-hover:text-gold transition-colors">${esc(project.name)}</${headingLevel}>
          <p class="mt-1 flex items-center gap-1.5 text-sm text-text-dim">${icon('MapPin', 'h-3.5 w-3.5')} ${esc(project.location)}</p>
        </div>
        ${icon('ArrowUpRight', 'mt-1 h-5 w-5 shrink-0 text-text-ghost group-hover:text-gold transition-colors')}
      </div>
    </a>`;
}
