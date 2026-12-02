// Tiny observable store for the Kelvin colour-temperature simulator
// (replaces the original zustand store).

export const KELVIN_PRESET_RANGES = {
  warm: { min: 3000, max: 3999, label: 'Warm White' },
  natural: { min: 4000, max: 5999, label: 'Natural White' },
  cool: { min: 6000, max: 6000, label: 'Cool White' },
};

export function getPresetFromKelvin(temp) {
  if (temp <= KELVIN_PRESET_RANGES.warm.max) return 'warm';
  if (temp <= KELVIN_PRESET_RANGES.natural.max) return 'natural';
  return 'cool';
}

export function getKelvinProfileLabel(temp) {
  return KELVIN_PRESET_RANGES[getPresetFromKelvin(temp)].label;
}

const hex = (n) => n.toString(16).padStart(2, '0');

export function getKelvinHexColor(temp) {
  if (temp <= 4000) {
    const ratio = Math.max(0, Math.min(1, (temp - 3000) / (4000 - 3000)));
    const r = Math.round(255 + (249 - 255) * ratio);
    const g = Math.round(249 + (247 - 249) * ratio);
    const b = Math.round(216 + (248 - 216) * ratio);
    return `#${hex(r)}${hex(g)}${hex(b)}`;
  }
  const ratio = Math.max(0, Math.min(1, (temp - 4000) / (6000 - 4000)));
  const r = Math.round(249 + (244 - 249) * ratio);
  const g = Math.round(247 + (253 - 247) * ratio);
  const b = Math.round(248 + (255 - 248) * ratio);
  return `#${hex(r)}${hex(g)}${hex(b)}`;
}

const PRESET_KELVIN = { warm: 3000, natural: 4000, cool: 6000 };

const listeners = new Set();
const state = {
  kelvin: 3000,
  activePreset: 'warm',
  selectedCategorySlug: null,
};

export const lightingStore = {
  get: () => state,
  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  setKelvin(temp) {
    state.kelvin = temp;
    state.activePreset = getPresetFromKelvin(temp);
    listeners.forEach((fn) => fn(state));
  },
  setPreset(preset) {
    state.activePreset = preset;
    state.kelvin = PRESET_KELVIN[preset];
    listeners.forEach((fn) => fn(state));
  },
  setSelectedCategory(slug) {
    state.selectedCategorySlug = slug;
    listeners.forEach((fn) => fn(state));
  },
};
