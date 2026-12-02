import { esc, icon, registerComponent } from '../ui.js';

/** Looping testimonials carousel (3-up on desktop, 1-up on mobile). */
export function testimonialsCarousel(testimonials, { autoPlayInterval = 5000 } = {}) {
  const count = testimonials.length;
  const canNavigate = count > 1;
  const loopItems = count > 0 ? [...testimonials, ...testimonials, ...testimonials] : [];
  const buttonClass =
    'w-11 h-11 flex items-center justify-center border border-border/60 text-text-dim hover:border-gold/60 hover:text-gold transition-colors duration-300 rounded-sm focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 cursor-pointer';

  return `
    <div data-component="testimonials" data-count="${count}" data-interval="${autoPlayInterval}">
      <div class="relative mb-16">
        <div class="text-center md:pr-20">
          <span class="eyebrow">testimonials</span>
          <h2 class="heading-2 mt-2">Praised by <span class="text-gold">design leaders</span></h2>
        </div>
        ${
          canNavigate
            ? `<div class="absolute top-0 right-0 flex items-center gap-1.5">
                 <button type="button" data-tc-prev class="${buttonClass}" aria-label="Previous testimonial">${icon('ChevronLeft', 'w-3.5 h-3.5', { strokeWidth: 1.25 })}</button>
                 <button type="button" data-tc-next class="${buttonClass}" aria-label="Next testimonial">${icon('ChevronRight', 'w-3.5 h-3.5', { strokeWidth: 1.25 })}</button>
               </div>`
            : ''
        }
      </div>

      <div data-tc-viewport class="overflow-hidden -mx-4">
        <div data-tc-track class="flex items-stretch transition-transform duration-700 ease-out-expo">
          ${loopItems
            .map(
              (t) => `
            <div data-tc-slide class="shrink-0 px-4 flex">
              <div class="flex-1 bg-surface border border-border p-8 rounded-sm flex flex-col">
                <p class="body italic flex-1">&ldquo;${esc(t.quote)}&rdquo;</p>
                <div class="mt-8 border-t border-border/40 pt-5 shrink-0">
                  <span class="font-sans text-sm font-semibold text-cream">${esc(t.author)}</span>
                  <span class="eyebrow block mt-1">${esc(t.firm)}</span>
                </div>
              </div>
            </div>`,
            )
            .join('')}
        </div>
      </div>
    </div>`;
}

registerComponent('testimonials', (root) => {
  const count = Number(root.dataset.count);
  if (count === 0) return;
  const interval = Number(root.dataset.interval) || 5000;
  const viewport = root.querySelector('[data-tc-viewport]');
  const track = root.querySelector('[data-tc-track]');
  const slides = [...root.querySelectorAll('[data-tc-slide]')];
  const startIndex = count;

  let visible = Math.min(window.matchMedia('(min-width: 768px)').matches ? 3 : 1, count);
  let slideWidth = 0;
  let index = startIndex;
  let paused = false;
  let timer;

  const layout = () => {
    slideWidth = viewport.offsetWidth / visible;
    slides.forEach((s) => (s.style.width = `${slideWidth}px`));
    track.style.transform = `translateX(-${index * slideWidth}px)`;
  };

  const withoutTransition = (fn) => {
    track.classList.remove('transition-transform', 'duration-700', 'ease-out-expo');
    fn();
    // two frames so the browser commits the jump before transitions return
    requestAnimationFrame(() =>
      requestAnimationFrame(() => track.classList.add('transition-transform', 'duration-700', 'ease-out-expo')),
    );
  };

  const goTo = (next) => {
    index = next;
    track.style.transform = `translateX(-${index * slideWidth}px)`;
  };

  const onTransitionEnd = (e) => {
    if (e.target !== track) return;
    if (index >= startIndex + count) withoutTransition(() => goTo(startIndex));
    else if (index < startIndex) withoutTransition(() => goTo(startIndex + count - 1));
  };

  const onResize = () => {
    visible = Math.min(window.matchMedia('(min-width: 768px)').matches ? 3 : 1, count);
    layout();
  };

  const start = () => {
    stop();
    if (count <= 1 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    timer = window.setInterval(() => {
      if (!paused) goTo(index + 1);
    }, interval);
  };
  const stop = () => window.clearInterval(timer);

  const pause = () => (paused = true);
  const resume = () => (paused = false);

  withoutTransition(layout);
  start();

  track.addEventListener('transitionend', onTransitionEnd);
  window.addEventListener('resize', onResize);
  root.addEventListener('mouseenter', pause);
  root.addEventListener('mouseleave', resume);
  root.addEventListener('focusin', pause);
  root.addEventListener('focusout', (e) => {
    if (!root.contains(e.relatedTarget)) resume();
  });
  root.querySelector('[data-tc-prev]')?.addEventListener('click', () => goTo(index - 1));
  root.querySelector('[data-tc-next]')?.addEventListener('click', () => goTo(index + 1));

  return () => {
    stop();
    window.removeEventListener('resize', onResize);
  };
});
