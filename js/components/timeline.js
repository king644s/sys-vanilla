// Sticky "stacking cards" company timeline.

import { companyTimeline } from '../data/companyTimeline.js';
import { esc, registerComponent } from '../ui.js';

/** Matches the header offset so sticky content sits below the nav. */
const NAV_OFFSET = 112;
/** Pixels of each prior card that stay visible in the stack. */
const STACK_PEEK = 6;

export function timelineCardStack() {
  const cards = companyTimeline
    .map(
      (entry, index) => `
    <article class="tl-stack-card sticky w-full bg-surface border-t border-border" data-tl-card="${index}" style="z-index:${index + 1}">
      <div class="container-page md:px-16 py-12 md:py-16 w-full grid grid-cols-1 md:grid-cols-[220px_1fr] gap-8 md:gap-16 items-start md:items-center">
        <div class="flex flex-col gap-3">
          <span class="eyebrow">${esc(entry.period)}</span>
          <span class="font-display font-semibold leading-none tracking-tight text-gold select-none" style="font-size:clamp(2.5rem, 5vw, 3.5rem)">${esc(entry.year)}</span>
          ${entry.yearEnd ? `<span class="eyebrow text-gold-light">to ${esc(entry.yearEnd)}</span>` : ''}
          <div class="w-8 h-px bg-gold mt-2"></div>
        </div>

        <div class="flex flex-col gap-4 md:border-l md:border-border md:pl-14">
          <div>
            <h3 class="heading-3 text-2xl md:text-[2rem] leading-tight">${esc(entry.title)}</h3>
            <span class="font-sans text-sm text-gold block mt-1.5">${esc(entry.subtitle)}</span>
          </div>
          <p class="body max-w-2xl">${esc(entry.description)}</p>
          <div class="flex items-baseline gap-4 pt-4 border-t border-border">
            <span class="font-display text-2xl md:text-[1.75rem] text-gold font-semibold tracking-tight leading-none">${esc(entry.metric)}</span>
            <span class="eyebrow text-text-dim">${esc(entry.metricLabel)}</span>
          </div>
        </div>
      </div>
    </article>`,
    )
    .join('');

  return `
    <section class="relative bg-void" data-component="timeline">
      <header data-tl-header class="sticky z-30 bg-void border-b border-border" style="top:${NAV_OFFSET}px">
        <div class="container-page py-10 md:py-14 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <span class="eyebrow block mb-3">Our journey</span>
            <h2 class="heading-2">Milestones that <br><span class="text-gold">shape the brand.</span></h2>
          </div>
          <p class="body max-w-xs hidden md:block">Scroll through the moments that matter to architects and designers — from 1991 to 2026.</p>
        </div>
      </header>
      ${cards}
    </section>`;
}

registerComponent('timeline', (root) => {
  const header = root.querySelector('[data-tl-header]');
  const cards = [...root.querySelectorAll('[data-tl-card]')];

  const update = () => {
    const cardsStickyTop = NAV_OFFSET + header.offsetHeight;
    cards.forEach((card, index) => {
      card.style.top = `${cardsStickyTop + index * STACK_PEEK}px`;
    });
  };

  update();
  const ro = new ResizeObserver(update);
  ro.observe(header);
  return () => ro.disconnect();
});
