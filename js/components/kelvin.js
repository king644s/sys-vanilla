// Colour-temperature slider + preset buttons, bound to the shared lighting store.

import { getKelvinHexColor, getKelvinProfileLabel, lightingStore } from '../store.js';
import { registerComponent } from '../ui.js';

const PRESET_BUTTON_BASE =
  'h-10 px-3 rounded-sm text-[13px] font-medium transition-all duration-300 border border-border text-text-dim hover:text-cream hover:border-border-mid focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2';

const PRESETS = [
  { id: 'warm', label: 'Warm White (3000K)' },
  { id: 'natural', label: 'Natural White (4000K)' },
  { id: 'cool', label: 'Cool White (6000K)' },
];

export function kelvinSlider() {
  const { kelvin } = lightingStore.get();
  return `
    <div class="w-full max-w-xl mx-auto flex flex-col gap-6" id="kelvin-slider-panel" data-component="kelvin-slider">
      <!-- Current Selection Indicators -->
      <div class="flex justify-between items-end">
        <div class="flex flex-col">
          <span class="eyebrow text-text-dim">Active Profile</span>
          <span data-kv-label class="font-sans text-base font-medium text-cream">${getKelvinProfileLabel(kelvin)}</span>
        </div>
        <div class="flex items-baseline gap-1 bg-surface-alt border border-border px-3 py-1.5">
          <span data-kv-value class="font-mono text-lg font-semibold text-gold">${kelvin}</span>
          <span class="font-mono text-xs text-text-dim">K</span>
        </div>
      </div>

      <!-- The Styled Slider Track -->
      <div class="relative group py-2">
        <input type="range" min="3000" max="6000" step="50" value="${kelvin}" data-kv-range
          class="w-full h-1.5 rounded-full appearance-none cursor-pointer focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:outline-none bg-transparent"
          style="background: linear-gradient(to right, #FFF9D8 0%, #F9F7F8 33.3%, #F4FDFF 100%)"
          aria-label="Color Temperature Kelvin Slider">
        <!-- Underlay glow tracks -->
        <div data-kv-glow class="absolute inset-0 -z-10 h-1.5 top-1/2 -translate-y-1/2 rounded-full blur-md opacity-50 transition-colors duration-300"></div>
      </div>

      <!-- Human Labels -->
      <div class="eyebrow flex justify-between text-text-dim">
        <span>Warm White (3000K)</span>
        <span>Cool White (6000K)</span>
      </div>

      <!-- Multi-mood Preset Toggles -->
      <div class="grid grid-cols-3 gap-2 mt-2">
        ${PRESETS.map((p) => `<button type="button" data-kv-preset="${p.id}" class="${PRESET_BUTTON_BASE}">${p.label}</button>`).join('')}
      </div>
    </div>`;
}

registerComponent('kelvin-slider', (root) => {
  const range = root.querySelector('[data-kv-range]');
  const label = root.querySelector('[data-kv-label]');
  const value = root.querySelector('[data-kv-value]');
  const glow = root.querySelector('[data-kv-glow]');
  const buttons = [...root.querySelectorAll('[data-kv-preset]')];

  const sync = ({ kelvin, activePreset }) => {
    const color = getKelvinHexColor(kelvin);
    label.textContent = getKelvinProfileLabel(kelvin);
    value.textContent = kelvin;
    if (Number(range.value) !== kelvin) range.value = kelvin;
    glow.style.backgroundColor = color;
    glow.style.boxShadow = `0 0 15px 4px ${color}88`;
    buttons.forEach((btn) => {
      const id = btn.dataset.kvPreset;
      if (id === activePreset) {
        btn.style.backgroundColor = `var(--active-${id}-bg)`;
        btn.style.borderColor = `var(--active-${id}-border)`;
        btn.style.color = `var(--active-${id}-text)`;
      } else {
        btn.style.backgroundColor = btn.style.borderColor = btn.style.color = '';
      }
    });
  };

  range.addEventListener('input', () => lightingStore.setKelvin(Number(range.value)));
  buttons.forEach((btn) => btn.addEventListener('click', () => lightingStore.setPreset(btn.dataset.kvPreset)));

  sync(lightingStore.get());
  return lightingStore.subscribe(sync);
});
