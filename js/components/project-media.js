// Project case-study pieces: MediaFrame (image/video), FactGrid and the three block layouts.

import { esc, icon, registerComponent, reveal } from '../ui.js';

/* ───────────── MediaFrame ───────────── */

export function mediaFrame(media, { aspect, className = '' }) {
  const isVideo = media.kind === 'video';
  const inner = isVideo
    ? `<video class="h-full w-full object-cover" ${media.poster ? `poster="${esc(media.poster)}"` : ''} muted loop playsinline preload="metadata" aria-label="${esc(media.alt)}">
         <source src="${esc(media.src)}" type="video/mp4">
       </video>
       <button type="button" data-pv-toggle aria-label="Play video"
         class="absolute bottom-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-surface/90 text-cream shadow-subtle backdrop-blur transition-colors hover:text-gold">
         ${icon('Play', 'h-4 w-4 translate-x-px')}
       </button>
       <span class="chip absolute left-3 top-3 z-10 h-6 bg-surface/90 backdrop-blur">Video</span>`
    : `<img src="${esc(media.src)}" alt="${esc(media.alt)}" loading="lazy" referrerpolicy="no-referrer" class="h-full w-full object-cover">`;

  return `
    <figure class="flex flex-col ${className}">
      <div class="relative min-h-0 overflow-hidden rounded-lg bg-surface-alt ${aspect}" ${isVideo ? 'data-component="project-video"' : ''}>
        ${inner}
      </div>
      ${
        media.caption || media.meta
          ? `<figcaption class="mt-3 flex flex-col gap-0.5">
               ${media.caption ? `<span class="text-sm font-medium text-cream">${esc(media.caption)}</span>` : ''}
               ${media.meta ? `<span class="font-mono text-xs text-text-dim">${esc(media.meta)}</span>` : ''}
             </figcaption>`
          : ''
      }
    </figure>`;
}

/** Plays muted while on screen, pauses off screen; never autoplays for reduced motion. */
registerComponent('project-video', (frame) => {
  const video = frame.querySelector('video');
  const toggleBtn = frame.querySelector('[data-pv-toggle]');
  let pausedByUser = false;

  const syncIcon = (playing) => {
    toggleBtn.innerHTML = playing ? icon('Pause', 'h-4 w-4') : icon('Play', 'h-4 w-4 translate-x-px');
    toggleBtn.setAttribute('aria-label', playing ? 'Pause video' : 'Play video');
  };

  const onPlay = () => syncIcon(true);
  const onPause = () => syncIcon(false);
  video.addEventListener('play', onPlay);
  video.addEventListener('pause', onPause);

  const onToggle = () => {
    if (video.paused) {
      pausedByUser = false;
      video.play().catch(() => {});
    } else {
      pausedByUser = true;
      video.pause();
    }
  };
  toggleBtn.addEventListener('click', onToggle);

  let observer;
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !pausedByUser) video.play().catch(() => {});
        else if (!entry.isIntersecting) video.pause();
      },
      { threshold: 0.35 },
    );
    observer.observe(video);
  }

  return () => {
    observer?.disconnect();
    video.pause();
  };
});

/* ───────────── FactGrid ───────────── */

// Column counts that always fill complete rows, so no empty cells show.
const FACT_COLUMNS = {
  1: 'grid-cols-1',
  2: 'grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-3',
  4: 'grid-cols-2 lg:grid-cols-4',
  5: 'grid-cols-1 sm:grid-cols-5',
  6: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6',
};

/** Key–value facts in the same bordered cell grid used for stats elsewhere on the site. */
export function factGrid(facts) {
  const columns = FACT_COLUMNS[facts.length] ?? 'grid-cols-2 sm:grid-cols-3';
  return `
    <dl class="grid gap-px overflow-hidden rounded-lg border border-border bg-border ${columns}">
      ${facts
        .map(
          (fact) => `
        <div class="flex flex-col gap-1 bg-surface p-5">
          <dt class="eyebrow text-text-dim">${esc(fact.label)}</dt>
          <dd class="text-sm font-medium text-cream">${esc(fact.value)}</dd>
        </div>`,
        )
        .join('')}
    </dl>`;
}

/* ───────────── Blocks ───────────── */

/** Split header used by the image and gallery blocks: title left, copy right. */
function blockHeader({ eyebrow, title, body }) {
  return `
    <div class="mb-10 grid grid-cols-1 gap-4 md:mb-12 lg:grid-cols-12 lg:gap-12">
      <div class="lg:col-span-5">
        <span class="eyebrow">${esc(eyebrow)}</span>
        <h2 class="heading-2 mt-2">${esc(title)}</h2>
      </div>
      <p class="body lg:col-span-6 lg:col-start-7 lg:self-end">${esc(body)}</p>
    </div>`;
}

const hasFacts = (block) => block.facts && block.facts.length > 0;

/** Landscape image (8 cols, 16:10) beside a portrait image (4 cols, 4:5) — equal heights. */
function imagePairBlock(block) {
  return `
    <section class="container-page section">
      ${reveal(blockHeader(block))}
      <div class="grid grid-cols-1 gap-x-5 gap-y-8 md:grid-cols-12">
        ${reveal(mediaFrame(block.horizontal, { aspect: 'aspect-[16/10]' }), { className: 'md:col-span-8' })}
        ${reveal(mediaFrame(block.vertical, { aspect: 'aspect-[4/5]' }), { delay: 0.08, className: 'md:col-span-4' })}
      </div>
      ${hasFacts(block) ? reveal(factGrid(block.facts), { className: 'mt-10' }) : ''}
    </section>`;
}

/** Portrait 9:16 video on the left; copy, facts and a landscape 16:9 video on the right. */
function videoPairBlock(block) {
  return `
    <section class="section border-y border-border bg-void-dark">
      <div class="container-page grid grid-cols-1 gap-x-5 gap-y-8 lg:grid-cols-12">
        <!-- On desktop the portrait video stretches to the column height so both videos end level. -->
        ${reveal(
          mediaFrame(block.vertical, {
            aspect: 'aspect-[9/16] lg:aspect-auto lg:flex-1',
            className: 'mx-auto max-w-sm lg:h-full lg:max-w-none',
          }),
          { className: 'order-3 lg:order-1 lg:col-span-4 lg:h-full' },
        )}
        <div class="order-1 flex flex-col gap-8 lg:order-2 lg:col-span-8 lg:justify-between">
          ${reveal(`
            <span class="eyebrow">${esc(block.eyebrow)}</span>
            <h2 class="heading-2 mt-2">${esc(block.title)}</h2>
            <p class="body mt-4 max-w-2xl">${esc(block.body)}</p>
            ${hasFacts(block) ? `<div class="mt-6">${factGrid(block.facts)}</div>` : ''}`)}
          ${reveal(mediaFrame(block.horizontal, { aspect: 'aspect-video' }), { delay: 0.08 })}
        </div>
      </div>
    </section>`;
}

/** Two rows that alternate landscape and portrait: image + video, then image + video. */
function mixedGalleryBlock(block) {
  return `
    <section class="container-page section">
      ${reveal(blockHeader(block))}
      <div class="grid grid-cols-1 gap-x-5 gap-y-8 md:grid-cols-12">
        ${reveal(mediaFrame(block.horizontalImage, { aspect: 'aspect-[16/10]' }), { className: 'md:col-span-8' })}
        ${reveal(mediaFrame(block.verticalVideo, { aspect: 'aspect-[4/5]' }), { delay: 0.08, className: 'md:col-span-4' })}
        ${reveal(mediaFrame(block.verticalImage, { aspect: 'aspect-[4/5]' }), { className: 'md:col-span-4' })}
        ${reveal(mediaFrame(block.horizontalVideo, { aspect: 'aspect-[16/10]' }), { delay: 0.08, className: 'md:col-span-8' })}
      </div>
      ${hasFacts(block) ? reveal(factGrid(block.facts), { className: 'mt-10' }) : ''}
    </section>`;
}

export function projectBlocks(blocks) {
  return blocks
    .map((block) => {
      switch (block.type) {
        case 'image-pair':
          return imagePairBlock(block);
        case 'video-pair':
          return videoPairBlock(block);
        case 'mixed-gallery':
          return mixedGalleryBlock(block);
        default:
          return '';
      }
    })
    .join('');
}
