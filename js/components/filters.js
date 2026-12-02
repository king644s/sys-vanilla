// Small helpers shared by the product listing pages (hub + category).

import { esc, icon, initProgressiveImages } from '../ui.js';

export const ACTIVE_CHIP_CLASS =
  'inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-surface pl-3 pr-2 text-[13px] text-cream';
export const CHIP_CLOSE_CLASS = 'rounded-full p-0.5 text-text-ghost hover:bg-surface-alt hover:text-cream';

export const checkboxClass = (checked) =>
  `flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors ${
    checked ? 'border-gold bg-gold text-on-accent' : 'border-border-high bg-surface text-transparent'
  }`;

/** A removable filter chip. `attrs` carries the data-act hooks for the click handler. */
export function filterChip(label, attrs, ariaLabel, closeClass = CHIP_CLOSE_CLASS) {
  return `<span class="${ACTIVE_CHIP_CLASS}">${esc(label)}
    <button type="button" ${attrs} aria-label="${esc(ariaLabel)}" class="${closeClass}">${icon('X', 'h-3.5 w-3.5')}</button>
  </span>`;
}

/**
 * Replaces a container's HTML but keeps keyboard focus (and the caret in a text
 * input) on the element carrying the same data-fid, so re-rendering a filter
 * panel never drops the user's place.
 */
export function replaceKeepingFocus(container, html) {
  const active = document.activeElement;
  const fid = active && container.contains(active) ? active.dataset.fid : null;
  const selection =
    fid && active.tagName === 'INPUT' && active.type === 'search'
      ? [active.selectionStart, active.selectionEnd]
      : null;

  container.innerHTML = html;
  initProgressiveImages(container);

  if (fid) {
    const next = [...container.querySelectorAll('[data-fid]')].find((el) => el.dataset.fid === fid);
    if (next) {
      next.focus({ preventScroll: true });
      if (selection) next.setSelectionRange(selection[0], selection[1]);
    }
  }
}

/** Full-screen mobile filters drawer (content is filled in by the caller). */
export function mobileFilterDrawer(id, content, resultCount) {
  return `
    <div class="fixed inset-0 z-[60] lg:hidden" id="${id}">
      <div class="fixed inset-0 bg-black/40 backdrop-blur-sm" data-act="close-filters"></div>
      <div data-lenis-prevent class="fixed inset-y-0 left-0 flex h-full w-full max-w-sm flex-col overflow-y-auto bg-void shadow-lifted">
        <div class="flex items-center justify-between border-b border-border px-5 py-4">
          <span class="text-base font-semibold">Filters</span>
          <button type="button" data-act="close-filters" aria-label="Close filters" class="rounded-sm p-1.5 hover:bg-surface-alt">${icon('X', 'h-5 w-5')}</button>
        </div>
        <div class="flex-1 px-5 py-5" data-drawer-content>${content}</div>
        <div class="sticky bottom-0 border-t border-border bg-void p-4">
          <button type="button" data-act="close-filters" data-drawer-count class="inline-flex items-center justify-center rounded-sm font-sans font-semibold whitespace-nowrap transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-luxury active:translate-y-px disabled:opacity-50 disabled:pointer-events-none cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold h-13 px-6 text-[15px] gap-2 bg-gold text-on-accent border border-gold hover:bg-gold-light hover:border-gold-light shadow-subtle w-full">
            Show ${resultCount} results
          </button>
        </div>
      </div>
    </div>`;
}
