// Three-image before/after compare with two draggable dividers.

import { esc, icon, registerComponent } from '../ui.js';

const MIN_GAP = 10;
const DEFAULT_DIVIDERS = [33, 66];
const PRESETS = { first: [82, 92], second: [8, 92], third: [8, 18] };

const DIVIDER_MOTION = ['transition-[left]', 'duration-700', 'ease-luxury', 'motion-reduce:transition-none'];
const CLIP_MOTION = ['transition-[clip-path]', 'duration-700', 'ease-luxury', 'motion-reduce:transition-none'];
const LABEL_MOTION = ['transition-[left,max-width]', 'duration-700', 'ease-luxury', 'motion-reduce:transition-none'];

const PRIMARY_BUTTON =
  'inline-flex items-center justify-center rounded-sm border border-gold-muted bg-gold h-10 px-4 text-sm font-semibold text-on-accent transition-all duration-300 hover:bg-gold-light hover:border-gold-light';
const RESET_BUTTON =
  'inline-flex items-center gap-2 rounded-sm border border-border bg-surface h-10 px-3 text-sm font-medium text-text-dim transition-all duration-300 hover:border-border-mid hover:text-cream disabled:cursor-default disabled:opacity-40 disabled:hover:border-border disabled:hover:text-text-dim';

function clampDividers([a, b]) {
  const p0 = Math.max(8, Math.min(a, b - MIN_GAP));
  const p1 = Math.max(p0 + MIN_GAP, Math.min(b, 92));
  return [p0, p1];
}

export function tripleImageCompare(images, { className = '' } = {}) {
  if (images.length !== 3) return '';
  const keys = ['first', 'second', 'third'];

  return `
    <div class="flex flex-col gap-3 ${className}" data-component="triple-compare">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          ${images
            .map(
              (img, i) => `<button type="button" data-tc-preset="${keys[i]}" class="${PRIMARY_BUTTON}" aria-pressed="false" aria-label="Show ${esc(img.label)} full width">${esc(img.label)}</button>`,
            )
            .join('')}
        </div>
        <button type="button" data-tc-reset class="${RESET_BUTTON}" aria-label="Reset image divider positions">
          ${icon('RotateCcw', 'h-3.5 w-3.5', { strokeWidth: 1.5 })} Reset
        </button>
      </div>

      <div data-tc-stage class="relative w-full aspect-video overflow-hidden border border-border rounded-sm bg-surface select-none touch-none">
        <!-- Three side-by-side segments — always fills full width -->
        ${images
          .map(
            (img) => `
          <div data-tc-clip class="absolute inset-0" aria-hidden="true">
            <img src="${esc(img.src)}" alt="" class="h-full w-full object-cover" draggable="false">
          </div>`,
          )
          .join('')}

        <!-- Segment labels -->
        ${images
          .map(
            (img) => `<span data-tc-label class="pointer-events-none absolute top-3 z-[1] rounded-sm bg-void/75 px-2.5 py-1 font-sans text-xs uppercase tracking-[0.08em] text-cream backdrop-blur-sm font-semibold">${esc(img.label)}</span>`,
          )
          .join('')}

        <!-- Two dividers between three full-width segments -->
        ${[0, 1]
          .map(
            (i) => `
          <div data-tc-handle="${i}" class="absolute inset-y-0 z-[2]">
            <div class="pointer-events-none absolute inset-y-0 -left-px w-px bg-cream/90 shadow-[0_0_12px_rgba(0,0,0,0.35)]" aria-hidden="true"></div>
            <div role="slider" data-tc-grip="${i}" aria-label="Adjust boundary for ${esc(images[i].label)}" tabindex="0"
              class="absolute top-1/2 left-0 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize items-center justify-center rounded-full border border-border bg-surface shadow-[0_4px_20px_rgba(0,0,0,0.2)] focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:outline-none">
              ${icon('MoveHorizontal', 'h-4 w-4 text-gold', { strokeWidth: 1.5 })}
            </div>
          </div>`,
          )
          .join('')}

        <!-- Keyboard-accessible range inputs (visually hidden) -->
        ${[0, 1].map((i) => `<input type="range" min="0" max="100" value="${DEFAULT_DIVIDERS[i]}" data-tc-range="${i}" class="sr-only" aria-label="Slider for ${esc(images[i].label)}">`).join('')}

        <span class="sr-only">${images.map((img) => esc(img.alt)).join('. ')}</span>
      </div>
    </div>`;
}

registerComponent('triple-compare', (root) => {
  const stage = root.querySelector('[data-tc-stage]');
  const clips = [...root.querySelectorAll('[data-tc-clip]')];
  const labels = [...root.querySelectorAll('[data-tc-label]')];
  const handles = [...root.querySelectorAll('[data-tc-handle]')];
  const grips = [...root.querySelectorAll('[data-tc-grip]')];
  const ranges = [...root.querySelectorAll('[data-tc-range]')];
  const presetButtons = [...root.querySelectorAll('[data-tc-preset]')];
  const resetBtn = root.querySelector('[data-tc-reset]');

  let dividers = [...DEFAULT_DIVIDERS];
  let dragging = false;

  const activePreset = () => Object.keys(PRESETS).find((k) => PRESETS[k][0] === dividers[0] && PRESETS[k][1] === dividers[1]) ?? null;

  const render = () => {
    const positions = [dividers[0], dividers[1], 100];
    const animate = !dragging;

    clips.forEach((clip, i) => {
      const left = i === 0 ? 0 : positions[i - 1];
      const right = positions[i];
      clip.style.clipPath = `inset(0 ${100 - right}% 0 ${left}%)`;
    });
    labels.forEach((label, i) => {
      const left = i === 0 ? 0 : positions[i - 1];
      const width = positions[i] - left;
      label.style.display = width < 12 ? 'none' : '';
      label.style.left = `calc(${left}% + 8px)`;
      label.style.maxWidth = `calc(${width}% - 16px)`;
    });
    handles.forEach((handle, i) => {
      handle.style.left = `${dividers[i]}%`;
    });
    grips.forEach((grip, i) => {
      grip.setAttribute('aria-valuemin', i === 0 ? 8 : dividers[0] + MIN_GAP);
      grip.setAttribute('aria-valuemax', i === 0 ? dividers[1] - MIN_GAP : 92);
      grip.setAttribute('aria-valuenow', Math.round(dividers[i]));
    });
    ranges.forEach((range, i) => {
      if (Number(range.value) !== dividers[i]) range.value = dividers[i];
    });

    const preset = activePreset();
    presetButtons.forEach((btn) => {
      const active = btn.dataset.tcPreset === preset;
      btn.setAttribute('aria-pressed', String(active));
      btn.classList.toggle('bg-gold-light', active);
      btn.classList.toggle('border-gold-light', active);
    });
    resetBtn.disabled = dividers[0] === DEFAULT_DIVIDERS[0] && dividers[1] === DEFAULT_DIVIDERS[1];

    for (const [els, classes] of [[clips, CLIP_MOTION], [labels, LABEL_MOTION], [handles, DIVIDER_MOTION]]) {
      els.forEach((el) => classes.forEach((c) => el.classList.toggle(c, animate)));
    }
  };

  const updateFromClientX = (index, clientX) => {
    const rect = stage.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    const next = [...dividers];
    next[index] = pct;
    dividers = clampDividers(next);
    render();
  };

  grips.forEach((grip, index) => {
    grip.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      grip.setPointerCapture(event.pointerId);
      dragging = true;
      render();

      const onMove = (e) => updateFromClientX(index, e.clientX);
      const onUp = () => {
        grip.releasePointerCapture(event.pointerId);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        dragging = false;
        render();
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    });
  });

  ranges.forEach((range, index) => {
    range.addEventListener('input', () => {
      const next = [...dividers];
      next[index] = Number(range.value);
      dividers = clampDividers(next);
      render();
    });
  });

  presetButtons.forEach((btn) =>
    btn.addEventListener('click', () => {
      dividers = [...PRESETS[btn.dataset.tcPreset]];
      render();
    }),
  );
  resetBtn.addEventListener('click', () => {
    dividers = [...DEFAULT_DIVIDERS];
    render();
  });

  render();
});
