// Sidebar that stays in view: when it is taller than the viewport, sticky `top`
// goes negative so page scroll moves the whole panel until its bottom is in
// view, then it pins. (Port of the useStickySidebarOffset hook.)

import { registerComponent } from '../ui.js';

/** Header height (--header-height, 72px) + 24px breathing room. */
const NAV_OFFSET_PX = 96;
const BOTTOM_GAP_PX = 24;

registerComponent('sticky-sidebar', (node) => {
  const gsap = window.gsap;
  let first = true;

  const sync = () => {
    const top = Math.min(NAV_OFFSET_PX, window.innerHeight - BOTTOM_GAP_PX - node.offsetHeight);
    if (!gsap) {
      node.style.top = `${top}px`;
      return;
    }
    if (first) {
      first = false;
      gsap.set(node, { top: `${top}px` });
      return;
    }
    gsap.to(node, { top: `${top}px`, duration: 0.5, ease: 'power3.out', overwrite: true });
  };

  const observer = new ResizeObserver(sync);
  observer.observe(node);
  window.addEventListener('resize', sync);
  sync();

  return () => {
    observer.disconnect();
    window.removeEventListener('resize', sync);
    gsap?.killTweensOf(node);
  };
});
