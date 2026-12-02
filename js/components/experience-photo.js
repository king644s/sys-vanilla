// Experience-centre photo with a lightbox that upgrades from a light preview to the hi-res image.

import { esc, icon, progressiveImage, registerComponent, scroller, setProgressiveSrc } from '../ui.js';

const THUMBNAIL_SRC = '/media/about-us/syslight-experience-center-thumbnail.webp';
const HIGHRES_SRC = '/media/about-us/syslight-experience-center-highres.jpg';
const ALT = 'SYSlight Experience Center in Goregaon West, Mumbai';

export function experienceCenterPhoto() {
  return `
    <button type="button" data-component="experience-photo"
      class="group relative w-full flex-1 min-h-60 overflow-hidden border border-border bg-surface cursor-zoom-in mb-6 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/50"
      aria-label="View Experience Center photo">
      <img src="${THUMBNAIL_SRC}" alt="${esc(ALT)}" loading="lazy"
           class="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.04]">
      <span class="absolute inset-0 bg-void/20 group-hover:bg-void/10 transition-colors duration-500"></span>
      <span class="absolute bottom-3 right-3 w-9 h-9 rounded-full bg-surface/95 border border-border flex items-center justify-center text-cream group-hover:border-gold group-hover:text-gold transition-colors shadow-lg backdrop-blur-sm">
        ${icon('ZoomIn', 'w-4 h-4')}
      </span>
    </button>`;
}

registerComponent('experience-photo', (trigger) => {
  let overlay = null;
  let statusTimer;

  const statusMarkup = (status) =>
    status === 'idle'
      ? ''
      : `<div role="status" aria-live="polite"
              class="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex items-center gap-3 bg-surface/90 border border-border px-4 py-3 backdrop-blur-sm max-w-[min(90vw,420px)]">
           ${status === 'loading' ? icon('Loader2', 'w-4 h-4 text-gold shrink-0 animate-spin') : '<span class="w-1.5 h-1.5 rounded-full bg-gold shrink-0"></span>'}
           <div class="flex flex-col gap-0.5">
             <span class="eyebrow">${status === 'loading' ? 'Loading high resolution' : 'High resolution ready'}</span>
             <span class="font-sans text-xs text-text-dim leading-snug">${
               status === 'loading'
                 ? 'Showing a lighter preview first to save data on your network.'
                 : 'The sharper image is now in view.'
             }</span>
           </div>
         </div>`;

  const setStatus = (status) => {
    if (!overlay) return;
    overlay.querySelector('[data-status-slot]').innerHTML = statusMarkup(status);
    window.clearTimeout(statusTimer);
    if (status === 'ready') statusTimer = window.setTimeout(() => setStatus('idle'), 3200);
  };

  const onKey = (e) => {
    if (e.key === 'Escape') close();
  };

  const open = () => {
    overlay = document.createElement('div');
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Experience Center photo');
    overlay.className = 'fixed inset-0 z-200 bg-void/95 backdrop-blur-md flex items-center justify-center p-6 md:p-12';
    overlay.innerHTML = `
      <button type="button" data-close class="absolute top-6 right-6 w-10 h-10 rounded-full border border-border bg-surface flex items-center justify-center text-cream hover:border-gold hover:text-gold transition-colors cursor-pointer z-10" aria-label="Close photo">${icon('X', 'w-5 h-5')}</button>
      <div class="relative max-h-[85vh] max-w-[min(90vw,1200px)]" data-frame>
        ${progressiveImage({
          thumbnailSrc: THUMBNAIL_SRC,
          fullSrc: HIGHRES_SRC,
          alt: `${ALT} — enlarged`,
          loading: 'eager',
          className: 'max-h-[85vh] max-w-[min(90vw,1200px)] object-contain select-none',
        })}
      </div>
      <div data-status-slot></div>`;

    overlay.addEventListener('click', (e) => {
      if (e.target.closest('[data-frame]')) return; // clicks on the photo do not close
      close();
    });

    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';
    scroller.lenis?.stop();
    window.addEventListener('keydown', onKey);

    setStatus('loading');
    const img = overlay.querySelector('img');
    setProgressiveSrc(img, THUMBNAIL_SRC, HIGHRES_SRC, () => setStatus('ready'));
  };

  function close() {
    if (!overlay) return;
    window.clearTimeout(statusTimer);
    overlay.remove();
    overlay = null;
    document.body.style.overflow = '';
    scroller.lenis?.start();
    window.removeEventListener('keydown', onKey);
  }

  trigger.addEventListener('click', open);
  return () => {
    close();
    document.body.style.overflow = '';
    scroller.lenis?.start();
  };
});
