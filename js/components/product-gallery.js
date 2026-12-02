// Product image carousel (thumbnails + main image + hover arrows) with a lightbox.

import { esc, icon, progressiveImage, registerComponent, scroller, setProgressiveSrc } from '../ui.js';

const NAV_BUTTON_SIZE = 40;
export const DEFAULT_IMAGE_ZOOM = 'scale-[1.6] group-hover:scale-[1.632]';
export const DEFAULT_THUMBNAIL_ZOOM = 'scale-[1.6]';

const THUMB_BASE =
  'w-14 h-14 md:w-16 md:h-16 border rounded-sm overflow-hidden cursor-pointer transition-all duration-300 p-1.5 bg-gold/5 dark:bg-surface-alt';
const THUMB_ACTIVE = 'border-gold shadow-[0_0_0_1px_var(--color-gold)]';
const THUMB_IDLE = 'border-border hover:border-border-mid';

const NAV_BTN =
  "absolute z-10 w-9 h-9 md:w-10 md:h-10 rounded-full bg-surface/95 border border-border flex items-center justify-center text-cream transition-opacity duration-200 hover:border-gold hover:text-gold cursor-pointer shadow-lg backdrop-blur-sm focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 before:absolute before:-inset-2 before:content-['']";

function normalizeSlides(images) {
  const source = images.filter((img) => img.thumbnail || img.full);
  return source.length === 0 ? [{ thumbnail: '', full: '' }] : source;
}

export function productImageCarousel({
  images,
  productName,
  imageZoomClass = DEFAULT_IMAGE_ZOOM,
  thumbnailZoomClass = DEFAULT_THUMBNAIL_ZOOM,
}) {
  const slides = normalizeSlides(images);
  const canNavigate = slides.length > 1;
  const first = slides[0];
  const canEnlarge = Boolean(first.full || first.thumbnail);

  return `
    <div class="flex flex-col gap-5 w-full" data-component="product-gallery"
         data-slides="${esc(JSON.stringify(slides))}" data-name="${esc(productName)}">
      <div class="flex gap-3 md:gap-4">
        <div class="flex flex-col gap-2 md:gap-2.5 shrink-0">
          ${slides
            .map(
              (slide, index) => `
            <button type="button" data-pg-thumb="${index}" class="${THUMB_BASE} ${index === 0 ? THUMB_ACTIVE : THUMB_IDLE}" aria-label="View image ${index + 1}">
              ${progressiveImage({
                thumbnailSrc: slide.thumbnail,
                fullSrc: slide.full,
                alt: `${productName} thumbnail ${index + 1}`,
                className: `w-full h-full object-contain object-center ${thumbnailZoomClass}`,
              })}
            </button>`,
            )
            .join('')}
        </div>

        <div data-pg-viewport class="group relative flex-1 aspect-square border border-border rounded-sm overflow-hidden bg-gold/5 dark:bg-surface-alt">
          <div class="product-image-halo product-image-halo--lg" aria-hidden="true"></div>
          <button type="button" data-pg-open ${canEnlarge ? '' : 'disabled'}
            class="absolute inset-0 z-[1] flex items-center justify-center p-6 md:p-10 cursor-zoom-in disabled:cursor-default focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-inset"
            aria-label="Enlarge ${esc(productName)} image">
            ${progressiveImage({
              thumbnailSrc: first.thumbnail,
              fullSrc: first.full,
              alt: productName,
              loading: 'eager',
              className: `max-h-full max-w-full h-auto w-auto object-contain object-center transition-transform duration-700 ease-out-expo pointer-events-none ${imageZoomClass}`,
              attrs: 'data-pg-main',
            })}
          </button>

          ${
            canNavigate
              ? `<button type="button" data-pg-prev class="${NAV_BTN} opacity-0 pointer-events-none" aria-label="Previous image">${icon('ChevronLeft', 'w-4 h-4 md:w-5 md:h-5')}</button>
                 <button type="button" data-pg-next class="${NAV_BTN} opacity-0 pointer-events-none" aria-label="Next image">${icon('ChevronRight', 'w-4 h-4 md:w-5 md:h-5')}</button>`
              : ''
          }

          <button type="button" data-pg-zoom ${canEnlarge ? '' : 'disabled'}
            class="absolute bottom-3 right-3 z-20 w-9 h-9 md:w-10 md:h-10 rounded-full bg-surface/95 border border-border flex items-center justify-center text-cream hover:border-gold hover:text-gold transition-colors duration-300 cursor-pointer shadow-lg backdrop-blur-sm disabled:opacity-40 disabled:cursor-not-allowed focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 before:absolute before:-inset-2 before:content-['']"
            aria-label="Enlarge image" title="Enlarge image">
            ${icon('ZoomIn', 'w-4 h-4')}
          </button>

          <span data-pg-count class="eyebrow absolute bottom-3 left-3 z-20 text-text-ghost bg-surface/80 border border-border/60 px-2 py-1 rounded-sm backdrop-blur-sm pointer-events-none">1 / ${slides.length}</span>
        </div>
      </div>
    </div>`;
}

registerComponent('product-gallery', (root) => {
  const slides = JSON.parse(root.dataset.slides);
  const name = root.dataset.name;
  const canNavigate = slides.length > 1;
  const viewport = root.querySelector('[data-pg-viewport]');
  const main = root.querySelector('[data-pg-main]');
  const thumbs = [...root.querySelectorAll('[data-pg-thumb]')];
  const prevBtn = root.querySelector('[data-pg-prev]');
  const nextBtn = root.querySelector('[data-pg-next]');
  const counter = root.querySelector('[data-pg-count]');

  let active = 0;
  let cursor = null;
  let side = null;
  let lightbox = null;
  let lightboxImg = null;
  let lightboxCount = null;

  const canEnlarge = () => Boolean(slides[active]?.full || slides[active]?.thumbnail);

  /* ── active slide ── */
  const setActive = (next) => {
    active = (next + slides.length) % slides.length;
    const slide = slides[active];
    thumbs.forEach((thumb, i) => {
      thumb.className = `${THUMB_BASE} ${i === active ? THUMB_ACTIVE : THUMB_IDLE}`;
    });
    setProgressiveSrc(main, slide.thumbnail, slide.full);
    counter.textContent = `${active + 1} / ${slides.length}`;
    if (lightbox) {
      setProgressiveSrc(lightboxImg, slide.thumbnail, slide.full);
      lightboxCount.textContent = `${active + 1} / ${slides.length}`;
    }
  };

  /* ── hover arrows that follow the cursor ── */
  const applyNav = () => {
    if (!canNavigate) return;
    const rect = viewport.getBoundingClientRect();
    const half = rect.width / 2;
    const radius = NAV_BUTTON_SIZE / 2;

    [['left', prevBtn], ['right', nextBtn]].forEach(([which, btn]) => {
      if (cursor) {
        const x =
          which === 'left'
            ? Math.max(radius, Math.min(cursor.x, half - radius))
            : Math.max(half + radius, Math.min(cursor.x, rect.width - radius));
        const y = Math.max(radius, Math.min(cursor.y, rect.height - radius));
        btn.style.left = `${x}px`;
        btn.style.top = `${y}px`;
        btn.style.transform = 'translate(-50%, -50%)';
      } else {
        btn.style.left = btn.style.top = btn.style.transform = '';
      }
      const show = side === which && cursor;
      btn.classList.toggle('opacity-100', Boolean(show));
      btn.classList.toggle('opacity-0', !show);
      btn.classList.toggle('pointer-events-none', !show);
    });
  };

  const onMove = (e) => {
    if (!canNavigate) return;
    const rect = viewport.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const radius = NAV_BUTTON_SIZE / 2;
    cursor = {
      x: Math.max(radius, Math.min(x, rect.width - radius)),
      y: Math.max(radius, Math.min(y, rect.height - radius)),
    };
    side = x < rect.width / 2 ? 'left' : 'right';
    applyNav();
  };
  const onLeave = () => {
    cursor = null;
    side = null;
    applyNav();
  };

  /* ── lightbox ── */
  const onKey = (e) => {
    if (e.key === 'Escape') closeLightbox();
    else if (e.key === 'ArrowLeft') setActive(active - 1);
    else if (e.key === 'ArrowRight') setActive(active + 1);
  };

  const openLightbox = () => {
    if (lightbox || !canEnlarge()) return;
    const slide = slides[active];
    lightbox = document.createElement('div');
    lightbox.setAttribute('role', 'dialog');
    lightbox.setAttribute('aria-modal', 'true');
    lightbox.setAttribute('aria-label', `${name} enlarged view`);
    lightbox.className = 'fixed inset-0 z-200 bg-void/95 backdrop-blur-md flex items-center justify-center p-6 md:p-12';
    const arrow = (which, label, side) => `
      <button type="button" data-lb-${which} aria-label="${label}"
        class="absolute ${side} top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-surface/95 border border-border flex items-center justify-center text-cream hover:border-gold hover:text-gold transition-colors cursor-pointer shadow-lg backdrop-blur-sm z-10">
        ${icon(which === 'prev' ? 'ChevronLeft' : 'ChevronRight', 'w-5 h-5')}
      </button>`;
    lightbox.innerHTML = `
      <button type="button" data-lb-close class="absolute top-6 right-6 w-10 h-10 rounded-full border border-border bg-surface flex items-center justify-center text-cream hover:border-gold hover:text-gold transition-colors cursor-pointer z-10" aria-label="Close enlarged view">${icon('X', 'w-5 h-5')}</button>
      ${canNavigate ? arrow('prev', 'Previous image', 'left-4 md:left-8') + arrow('next', 'Next image', 'right-4 md:right-8') : ''}
      <span data-lb-count class="eyebrow absolute bottom-6 left-1/2 -translate-x-1/2 text-text-dim bg-surface/80 border border-border/60 px-3 py-1.5 rounded-sm backdrop-blur-sm pointer-events-none z-10">${active + 1} / ${slides.length}</span>
      ${progressiveImage({
        thumbnailSrc: slide.thumbnail,
        fullSrc: slide.full,
        alt: `${name} — enlarged`,
        loading: 'eager',
        className: 'max-h-[85vh] max-w-[min(90vw,1200px)] object-contain select-none',
        attrs: 'data-lb-img',
      })}`;
    lightboxImg = lightbox.querySelector('[data-lb-img]');
    lightboxCount = lightbox.querySelector('[data-lb-count]');
    if (lightboxImg.dataset.fullSrc) setProgressiveSrc(lightboxImg, slide.thumbnail, slide.full);

    lightbox.addEventListener('click', (e) => {
      if (e.target.closest('[data-lb-close]') || e.target === lightbox) return closeLightbox();
      if (e.target.closest('[data-lb-prev]')) {
        e.stopPropagation();
        setActive(active - 1);
      } else if (e.target.closest('[data-lb-next]')) {
        e.stopPropagation();
        setActive(active + 1);
      } else {
        closeLightbox(); // the original closes on any backdrop/image click
      }
    });

    document.body.appendChild(lightbox);
    document.body.style.overflow = 'hidden';
    scroller.lenis?.stop();
    window.addEventListener('keydown', onKey);
  };

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.remove();
    lightbox = lightboxImg = lightboxCount = null;
    document.body.style.overflow = '';
    scroller.lenis?.start();
    window.removeEventListener('keydown', onKey);
  }

  /* ── wiring ── */
  const onClick = (e) => {
    const thumb = e.target.closest('[data-pg-thumb]');
    if (thumb) return setActive(Number(thumb.dataset.pgThumb));
    if (e.target.closest('[data-pg-prev]')) {
      e.stopPropagation();
      return setActive(active - 1);
    }
    if (e.target.closest('[data-pg-next]')) {
      e.stopPropagation();
      return setActive(active + 1);
    }
    if (e.target.closest('[data-pg-zoom]')) {
      e.stopPropagation();
      return openLightbox();
    }
    if (e.target.closest('[data-pg-open]')) openLightbox();
  };

  root.addEventListener('click', onClick);
  viewport.addEventListener('mousemove', onMove);
  viewport.addEventListener('mouseleave', onLeave);

  return () => {
    closeLightbox();
    document.body.style.overflow = '';
    scroller.lenis?.start();
  };
});
