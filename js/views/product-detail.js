import { PRODUCTS } from '../data.js';
import { ROUTES, categoryPath } from '../lib/routes.js';
import { quoteHref } from '../lib/site.js';
import { buildProductInquiryMessage, buildWhatsAppUrl } from '../lib/whatsapp.js';
import {
  formatHangingProfileSizeDisplay,
  formatHangingProfileWattageDisplay,
  getHangingProfileFinishes,
  getHangingProfileSizeOptions,
  getHangingProfileWattageOptions,
  isHangingProfileProduct,
} from '../utils/hangingProfileProduct.js';
import {
  getProductDetailWattOptions,
  getProductFeatureImages,
  getProductImageZoomClass,
  getProductImagesForWatt,
} from '../utils/productAssets.js';
import { getProductCodeDisplay } from '../utils/productCodes.js';
import { getProductWattageOptions } from '../utils/productWattage.js';
import { buttonClasses, esc, icon, mountComponents, reveal, sectionHeader, whatsAppIcon } from '../ui.js';
import { breadcrumbs } from '../components/breadcrumbs.js';
import { productCard } from '../components/cards.js';
import { productFAQ } from '../components/faq.js';
import { productFeatures } from '../components/features.js';
import { productImageCarousel } from '../components/product-gallery.js';
import { productSpecifications } from '../components/product-specs.js';

const DEFAULT_FINISHES = [
  { id: 'white', label: 'White', swatch: '#F4F4F5', images: [] },
  { id: 'black', label: 'Black', swatch: '#1C1C1F', images: [] },
];

function setup(product) {
  const isHangingProfile = isHangingProfileProduct(product);
  const finishOptions = isHangingProfile ? getHangingProfileFinishes(product) : DEFAULT_FINISHES;
  const wattOptions = getProductDetailWattOptions(product);
  return { isHangingProfile, finishOptions, wattOptions };
}

/* ── pieces that change with the selected wattage / finish ── */

function wattageSelector(wattOptions, selectedWattage) {
  return `
    <p class="field-label mb-2.5">Wattage <span class="font-normal text-text-dim">— ${esc(selectedWattage)}</span></p>
    <div class="flex flex-wrap gap-2" role="radiogroup" aria-label="Select wattage">
      ${wattOptions
        .map((wattage) => {
          const active = selectedWattage === wattage;
          return `
          <button type="button" role="radio" aria-checked="${active}" data-wattage="${esc(wattage)}"
            class="h-10 min-w-16 rounded-sm border px-4 text-sm font-medium transition-colors ${
              active ? 'border-gold bg-accent-soft text-gold' : 'border-border-mid text-cream hover:border-border-high'
            }">${esc(wattage)}</button>`;
        })
        .join('')}
    </div>`;
}

function finishSelector(finishOptions, selectedFinishId, isHangingProfile) {
  const activeFinish = finishOptions.find((f) => f.id === selectedFinishId) ?? finishOptions[0];
  return `
    <p class="field-label mb-2.5">${isHangingProfile ? 'Body finish' : 'Colour'} <span class="font-normal text-text-dim">— ${esc(activeFinish.label)}</span></p>
    <div class="flex gap-3">
      ${finishOptions
        .map((finish) => {
          const active = selectedFinishId === finish.id;
          return `
          <button type="button" data-finish="${esc(finish.id)}" title="${esc(finish.label)}"
            aria-label="Select ${isHangingProfile ? 'body finish' : 'colour'} ${esc(finish.label)}" aria-pressed="${active}"
            class="flex h-10 w-10 items-center justify-center rounded-full border-2 transition-colors ${
              active ? 'border-gold' : 'border-transparent hover:border-border-high'
            }">
            <span class="block h-7 w-7 rounded-full border border-black/10" style="background-color:${esc(finish.swatch)}"></span>
          </button>`;
        })
        .join('')}
    </div>`;
}

export function render({ view }) {
  const product = PRODUCTS.find((p) => p.slug === view.productSlug);

  if (!product) {
    return `
      <div class="container-page flex flex-col items-center py-24 text-center">
        <h1 class="heading-2">Product not found</h1>
        <p class="body mt-2">It may have been renamed or retired. Browse the full range instead.</p>
        <a href="${ROUTES.products}" class="${buttonClasses('primary')} mt-6">All products</a>
      </div>`;
  }

  const { isHangingProfile, finishOptions, wattOptions } = setup(product);
  const selectedWattage = wattOptions.length > 0 ? wattOptions[0] : null;
  const selectedFinishId = finishOptions[0]?.id ?? 'white';

  const relatedProducts = PRODUCTS.filter(
    (p) => (p.family ?? p.category) === (product.family ?? product.category) && p.id !== product.id,
  ).slice(0, 3);

  const showWattSelector = wattOptions.length > 1;
  const hangingWattages = isHangingProfile ? getHangingProfileWattageOptions(product) : [];
  const hangingWattageDisplay = isHangingProfile ? formatHangingProfileWattageDisplay(hangingWattages) : null;
  const hangingSizes = isHangingProfile ? getHangingProfileSizeOptions(product) : [];
  const hangingSizeDisplay = isHangingProfile ? formatHangingProfileSizeDisplay(hangingSizes) : null;
  const fallbackWattOptions = getProductWattageOptions(product);
  const displayOnlyWattages = isHangingProfile ? [] : !showWattSelector ? fallbackWattOptions : [];

  const catalogId = getProductCodeDisplay(product);
  const whatsAppInquiryUrl = buildWhatsAppUrl(buildProductInquiryMessage(product));
  const quoteLabel = catalogId ? `${product.name} (${catalogId})` : product.name;

  const infoRows =
    displayOnlyWattages.length > 0 || hangingWattageDisplay || hangingSizeDisplay
      ? `<dl class="grid grid-cols-1 divide-y divide-border overflow-hidden rounded-md border border-border">
          ${
            hangingWattageDisplay
              ? `<div class="grid grid-cols-3 gap-4 px-4 py-3 text-sm"><dt class="text-text-dim">Available wattage</dt><dd class="col-span-2 font-medium text-cream break-words">${esc(hangingWattageDisplay)}</dd></div>`
              : ''
          }
          ${
            hangingSizeDisplay
              ? `<div class="grid grid-cols-3 gap-4 px-4 py-3 text-sm"><dt class="text-text-dim">Available size</dt><dd class="col-span-2 font-medium text-cream break-words">${esc(hangingSizeDisplay)}</dd></div>`
              : ''
          }
          ${
            !hangingWattageDisplay && displayOnlyWattages.length > 0
              ? `<div class="grid grid-cols-3 gap-4 px-4 py-3 text-sm"><dt class="text-text-dim">Available wattage</dt>
                   <dd class="col-span-2 flex flex-wrap gap-1.5">${displayOnlyWattages.map((w) => `<span class="chip h-6">${esc(w)}</span>`).join('')}</dd></div>`
              : ''
          }
        </dl>`
      : '';

  return `
    <div class="transition-page-enter" data-product-detail>
      ${breadcrumbs(view)}

      <section class="container-page grid grid-cols-1 gap-10 pb-16 pt-4 lg:grid-cols-12 lg:gap-14">
        <div class="lg:col-span-6 lg:sticky lg:top-[calc(var(--header-height)+24px)] lg:self-start" data-pd-gallery></div>

        <div class="flex min-w-0 flex-col gap-7 lg:col-span-6">
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <span class="eyebrow">${esc(product.seriesName && product.section ? `${product.seriesName} · ${product.section}` : 'Architectural series')}</span>
              ${product.isBestseller ? '<span class="chip chip-accent h-6">Bestseller</span>' : ''}
            </div>
            <h1 class="heading-1 mt-3">${esc(product.name)}</h1>
            ${catalogId ? `<p class="mt-2 font-mono text-sm text-text-dim"><span class="text-text-ghost">Code </span>${esc(catalogId)}</p>` : ''}
          </div>

          <p class="lead">${esc(product.description)}</p>

          ${showWattSelector ? `<div data-pd-wattage>${wattageSelector(wattOptions, selectedWattage)}</div>` : ''}

          ${infoRows}

          <div data-pd-finish>${finishSelector(finishOptions, selectedFinishId, isHangingProfile)}</div>

          <div class="flex flex-col gap-3">
            <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <a href="${esc(quoteHref(quoteLabel))}" class="${buttonClasses('primary', 'lg', 'w-full')}">Request a quote</a>
              <a href="${esc(whatsAppInquiryUrl)}" target="_blank" rel="noopener noreferrer" class="${buttonClasses('secondary', 'lg', 'w-full')}">
                ${whatsAppIcon('h-4 w-4 text-[#25D366]')} Ask on WhatsApp
              </a>
            </div>
            <a href="${ROUTES.contact}?topic=spec&product=${encodeURIComponent(quoteLabel)}" class="inline-flex items-center gap-2 self-start text-sm font-semibold text-gold hover:underline">
              ${icon('FileText', 'h-4 w-4')} Request spec sheet and IES file
            </a>
          </div>

          <ul class="grid grid-cols-1 gap-3 rounded-md bg-surface-alt p-4 text-sm text-text-dim sm:grid-cols-3">
            <li class="flex items-center gap-2">${icon('ShieldCheck', 'h-4 w-4 text-gold')} CRI 92+ chips</li>
            <li class="flex items-center gap-2">${icon('Factory', 'h-4 w-4 text-gold')} Made in India</li>
            <li class="flex items-center gap-2">${icon('Headset', 'h-4 w-4 text-gold')} Design desk support</li>
          </ul>

          <div class="pt-2">${reveal(productSpecifications(product))}</div>
        </div>
      </section>

      <div data-pd-features></div>

      ${
        relatedProducts.length > 0
          ? `<section class="section border-t border-border bg-void-dark">
              <div class="container-page">
                ${sectionHeader({
                  eyebrow: 'Same family',
                  title: 'You may also like',
                  action: `<a href="${esc(categoryPath(product.category))}" class="link-arrow">View the full range ${icon('ArrowRight', 'h-4 w-4')}</a>`,
                })}
                <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">${relatedProducts.map((prod) => productCard(prod)).join('')}</div>
              </div>
            </section>`
          : ''
      }

      ${productFAQ()}
    </div>`;
}

export function mount(root, { view }) {
  const product = PRODUCTS.find((p) => p.slug === view.productSlug);
  if (!product) return;

  const { isHangingProfile, finishOptions, wattOptions } = setup(product);
  const state = {
    selectedWattage: wattOptions.length > 0 ? wattOptions[0] : null,
    selectedFinishId: finishOptions[0]?.id ?? 'white',
  };

  const galleryEl = root.querySelector('[data-pd-gallery]');
  const featuresEl = root.querySelector('[data-pd-features]');
  const wattageEl = root.querySelector('[data-pd-wattage]');
  const finishEl = root.querySelector('[data-pd-finish]');

  const carouselZoomClass = getProductImageZoomClass(product, 'carousel');
  const thumbnailZoomClass = getProductImageZoomClass(product, 'thumbnail');
  const featureZoomClass = getProductImageZoomClass(product, 'feature');

  let galleryCleanup = () => {};
  let featuresCleanup = () => {};

  // Remounting the carousel resets it to the first image (the original keyed it on wattage + finish).
  const renderGallery = () => {
    galleryCleanup();
    galleryEl.innerHTML = productImageCarousel({
      images: getProductImagesForWatt(product, state.selectedWattage),
      productName: product.name,
      imageZoomClass: carouselZoomClass,
      thumbnailZoomClass,
    });
    galleryCleanup = mountComponents(galleryEl);
  };

  const renderFeatures = () => {
    featuresCleanup();
    featuresEl.innerHTML = productFeatures({
      images: getProductFeatureImages(product, state.selectedWattage),
      productName: product.name,
      imageZoomClass: featureZoomClass,
    });
    featuresCleanup = mountComponents(featuresEl);
  };

  renderGallery();
  renderFeatures();

  const onClick = (e) => {
    const wattBtn = e.target.closest('[data-wattage]');
    if (wattBtn) {
      state.selectedWattage = wattBtn.dataset.wattage;
      wattageEl.innerHTML = wattageSelector(wattOptions, state.selectedWattage);
      renderGallery();
      renderFeatures();
      return;
    }
    const finishBtn = e.target.closest('[data-finish]');
    if (finishBtn) {
      state.selectedFinishId = finishBtn.dataset.finish;
      finishEl.innerHTML = finishSelector(finishOptions, state.selectedFinishId, isHangingProfile);
      renderGallery();
    }
  };
  root.addEventListener('click', onClick);

  return () => {
    galleryCleanup();
    featuresCleanup();
  };
}
