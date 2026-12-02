// Shared UI helpers: HTML escaping, the Button class builder, ScrollReveal and
// ProgressiveImage behaviour, and the behaviour registry used by every component.
//
// Components in this project are plain functions that return HTML strings.
// Anything interactive tags its root with `data-component="name"`; after a
// view is inserted into the DOM, `mountComponents(root)` finds those elements
// and runs the matching function registered with `registerComponent`.

import { icon } from './icons.js';

/* ───────────────────────── escaping ───────────────────────── */

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escapes text for safe use in HTML text nodes and attribute values. */
export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ESCAPES[ch]);
}

/** Joins truthy class names. */
export function cx(...parts) {
  return parts.filter(Boolean).join(' ');
}

/* ───────────────────────── Button ───────────────────────── */

const SIZE_CLASSES = {
  sm: 'h-9 px-3.5 text-[13px] gap-1.5',
  md: 'h-11 px-5 text-sm gap-2',
  lg: 'h-13 px-6 text-[15px] gap-2',
};

const VARIANT_CLASSES = {
  primary: 'bg-gold text-on-accent border border-gold hover:bg-gold-light hover:border-gold-light shadow-subtle',
  secondary: 'bg-surface text-cream border border-border-mid hover:border-border-high hover:bg-surface-alt',
  ghost: 'text-cream border border-transparent hover:bg-surface-alt',
  'gold-outline': 'bg-transparent text-gold border border-gold/40 hover:border-gold hover:bg-accent-soft',
  inverse: 'bg-white text-[#111114] border border-white hover:bg-white/90',
};

export function buttonClasses(variant = 'secondary', size = 'md', className = '') {
  return [
    'inline-flex items-center justify-center rounded-sm font-sans font-semibold whitespace-nowrap',
    'transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-luxury',
    'active:translate-y-px disabled:opacity-50 disabled:pointer-events-none cursor-pointer',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold',
    SIZE_CLASSES[size],
    VARIANT_CLASSES[variant],
    className,
  ].join(' ');
}

/**
 * Button / link. With `href` it renders an anchor (external → new tab);
 * otherwise a <button>.
 */
export function button({
  children,
  variant = 'secondary',
  size = 'md',
  className = '',
  href,
  external = false,
  disabled = false,
  type = 'button',
  attrs = '',
}) {
  const classes = buttonClasses(variant, size, className);
  if (href) {
    const ext = external ? ' target="_blank" rel="noopener noreferrer"' : '';
    return `<a href="${esc(href)}" class="${classes}"${ext} ${attrs}>${children}</a>`;
  }
  return `<button type="${type}"${disabled ? ' disabled' : ''} class="${classes}" ${attrs}>${children}</button>`;
}

/* ───────────────────────── SectionHeader ───────────────────────── */

/** eyebrow → title → optional description, with an optional action on the right. */
export function sectionHeader({ eyebrow, title, description, action, align = 'left', as = 'h2', className = '' }) {
  const centered = align === 'center';
  return `
    <div class="flex flex-col gap-6 mb-10 md:mb-14 ${
      centered ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between'
    } ${className}">
      <div class="flex flex-col gap-3 ${centered ? 'items-center max-w-2xl' : 'max-w-2xl'}">
        ${eyebrow ? `<span class="eyebrow">${eyebrow}</span>` : ''}
        <${as} class="${as === 'h1' ? 'heading-1' : 'heading-2'}">${title}</${as}>
        ${description ? `<p class="lead max-w-xl">${description}</p>` : ''}
      </div>
      ${action ? `<div class="shrink-0">${action}</div>` : ''}
    </div>`;
}

/* ───────────────────────── ScrollReveal ───────────────────────── */

/**
 * Wraps children in a block that fades in once it scrolls into view.
 * (The original React component also declared a slide direction, but that value
 * was written to an invalid `transform` and never took effect — so the visible
 * behaviour is a fade, which is exactly what this reproduces.)
 */
export function reveal(children, { delay = 0, duration = 0.8, className = '' } = {}) {
  return `<div class="transition-all ease-luxury ${className}" data-reveal style="transition-duration:${duration}s;transition-delay:${delay}s;opacity:0">${children}</div>`;
}

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function showRevealed(el) {
  el.style.opacity = '1';
  el.style.transform = 'translateY(0) translateX(0) scale(1)';
}

/** Observes every [data-reveal] element under root. */
export function initReveal(root) {
  const items = root.querySelectorAll('[data-reveal]');
  if (items.length === 0) return () => {};

  if (prefersReducedMotion()) {
    items.forEach(showRevealed);
    return () => {};
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          showRevealed(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -50px 0px' },
  );
  items.forEach((el) => observer.observe(el));
  return () => observer.disconnect();
}

/* ───────────────────────── ProgressiveImage ───────────────────────── */

/**
 * <img> that shows a light thumbnail first, then swaps to the full image once
 * it has loaded in the background. Call initProgressiveImages(root) after
 * inserting into the DOM.
 */
export function progressiveImage({ thumbnailSrc, fullSrc, alt = '', className = '', loading = 'lazy', attrs = '' }) {
  const src = thumbnailSrc || fullSrc || '';
  const hiRes = !fullSrc || thumbnailSrc === fullSrc;
  return `<img src="${esc(src)}" ${hiRes ? '' : `data-full-src="${esc(fullSrc)}"`} alt="${esc(alt)}" loading="${loading}" referrerpolicy="no-referrer" class="${className}${hiRes ? '' : ' blur-[0.5px]'}" draggable="false" ${attrs}>`;
}

/** Swaps an image element to its full-resolution source once it has loaded. */
export function upgradeImage(img, onLoad) {
  const full = img.dataset.fullSrc;
  if (!full || img.getAttribute('src') === full) return;
  const probe = new Image();
  probe.onload = () => {
    if (img.dataset.fullSrc !== full) return; // element was re-pointed meanwhile
    img.src = full;
    img.classList.remove('blur-[0.5px]');
    delete img.dataset.fullSrc;
    onLoad?.();
  };
  probe.src = full;
}

/** Re-points an existing progressive <img> at a new thumbnail/full pair. */
export function setProgressiveSrc(img, thumbnailSrc, fullSrc, onLoad) {
  const src = thumbnailSrc || fullSrc || '';
  img.src = src;
  if (fullSrc && fullSrc !== thumbnailSrc) {
    img.dataset.fullSrc = fullSrc;
    img.classList.add('blur-[0.5px]');
    upgradeImage(img, onLoad);
  } else {
    delete img.dataset.fullSrc;
    img.classList.remove('blur-[0.5px]');
  }
}

export function initProgressiveImages(root) {
  root.querySelectorAll('img[data-full-src]').forEach((img) => upgradeImage(img));
}

/* ───────────────────────── component registry ───────────────────────── */

const registry = new Map();

/** Registers behaviour for elements tagged data-component="name". */
export function registerComponent(name, mount) {
  registry.set(name, mount);
}

/**
 * Runs scroll-reveal, progressive images and every registered component under
 * `root`. Returns a single cleanup function.
 */
export function mountComponents(root) {
  const cleanups = [initReveal(root)];
  initProgressiveImages(root);

  root.querySelectorAll('[data-component]').forEach((el) => {
    if (el.dataset.mounted) return;
    const mount = registry.get(el.dataset.component);
    if (!mount) return;
    el.dataset.mounted = 'true';
    const cleanup = mount(el);
    if (typeof cleanup === 'function') cleanups.push(cleanup);
  });

  return () => cleanups.forEach((fn) => fn());
}

/* ───────────────────────── misc shared bits ───────────────────────── */

export function whatsAppIcon(className = '') {
  return `<svg viewBox="0 0 24 24" aria-hidden="true" class="${className}" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.435 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>`;
}

/** Lenis instance (set in main.js) — used to pause page scroll while a lightbox is open. */
export const scroller = {
  get lenis() {
    return window.__lenis ?? null;
  },
};

export { icon };
