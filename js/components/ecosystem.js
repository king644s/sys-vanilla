// Home-automation page sections:
//   HomeAutomationHero · IntelligentEcosystemShowcase · EcosystemPhotonMesh ·
//   EcosystemLuminousSpectrum · ControlModesShowcase · SmartSolutionsShowcase

import {
  CONTROL_MODES,
  ECOSYSTEM_COPY,
  ECOSYSTEM_CYCLE_MS,
  ECOSYSTEM_FEATURES,
  ECOSYSTEM_MESH_COPY,
  ECOSYSTEM_PILLARS,
  ECOSYSTEM_SPECTRUM_COPY,
  SMART_SOLUTIONS,
  VOICE_INTEGRATIONS,
} from '../data/smartEcosystem.js';
import { ROUTES } from '../lib/routes.js';
import { esc, icon, registerComponent, reveal } from '../ui.js';

const pad = (n) => String(n).padStart(2, '0');
let uidCounter = 0;
const uid = () => `u${++uidCounter}`;

/**
 * Cycles an index while the stage is on screen; pauses while the pointer is
 * over it. (Port of the useVisibleCycle hook.)
 */
function visibleCycle(stage, length, intervalMs, onIndex) {
  let index = 0;
  let paused = false;
  let timer;

  const set = (next) => {
    index = ((next % length) + length) % length;
    onIndex(index);
  };
  const start = () => {
    if (timer != null) return;
    timer = window.setInterval(() => {
      if (!paused) set(index + 1);
    }, intervalMs);
  };
  const stop = () => {
    if (timer == null) return;
    window.clearInterval(timer);
    timer = undefined;
  };

  const pause = () => (paused = true);
  const resume = () => (paused = false);
  stage.addEventListener('pointerenter', pause);
  stage.addEventListener('pointerleave', resume);

  let observer;
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    observer = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()), { threshold: 0.2 });
    observer.observe(stage);
  }

  return {
    select: set,
    get index() {
      return index;
    },
    destroy() {
      observer?.disconnect();
      stop();
      stage.removeEventListener('pointerenter', pause);
      stage.removeEventListener('pointerleave', resume);
    },
  };
}

/* ═══════════════════════ Hero ═══════════════════════ */

const STATUS_CARDS = [
  { id: 'lighting', label: 'Lighting', status: 'Dimmed · 80%', icon: 'Lightbulb', className: 'top-[18%] left-[8%] sm:left-[12%] lg:left-[18%]' },
  { id: 'curtains', label: 'Curtains', status: 'Open', icon: 'Blinds', className: 'top-[34%] left-[28%] sm:left-[34%] lg:left-[40%]' },
  { id: 'ac', label: 'AC Room', status: '24°C', icon: 'Thermometer', className: 'top-[52%] left-[10%] sm:left-[16%] lg:left-[22%]' },
  { id: 'security', label: 'Security', status: 'Armed', icon: 'Shield', className: 'top-[68%] left-[30%] sm:left-[36%] lg:left-[42%]' },
];

export function homeAutomationHero() {
  return `
    <section class="relative w-full min-h-[min(100vh,920px)] overflow-hidden bg-[#050508] text-white">
      <!-- Full-bleed hero image -->
      <div class="absolute inset-0">
        <img src="/media/images/home-automation/hero-image.jpg" alt="Luxury living room with layered architectural lighting and smart home controls"
             class="absolute inset-0 h-full w-full object-cover object-[68%_center] scale-[1.02]">
        <!-- Left readability wash -->
        <div class="absolute inset-0 bg-gradient-to-r from-[#050508] via-[#050508]/92 via-35% to-transparent to-70%"></div>
        <!-- Bottom fade into next section -->
        <div class="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#050508] to-transparent"></div>
        <!-- Soft purple ambient -->
        <div class="absolute -left-20 top-1/3 h-[420px] w-[420px] rounded-full bg-gold/15 blur-[120px] pointer-events-none"></div>
      </div>

      <div class="relative z-10 container-page py-16 md:py-20 lg:py-24 min-h-[min(100vh,920px)] flex items-center">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 w-full items-center">
          <!-- Copy column -->
          <div class="lg:col-span-5 xl:col-span-5 flex flex-col gap-7 md:gap-8 max-w-xl">
            ${reveal(`<h1 class="display-1 text-white">Control every corner of <span class="text-[#A7A4F2]">your home</span></h1>`)}
            ${reveal(
              `<p class="lead text-white/70 max-w-md">Smart lighting, security, climate, entertainment, and automation — unified into one seamless ecosystem designed for modern living.</p>`,
              { delay: 0.08 },
            )}
            ${reveal(
              `<div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 pt-1">
                <a href="#smart-solutions"
                   class="group inline-flex h-12 items-center justify-between gap-4 rounded-full bg-gold hover:bg-gold-light text-white pl-5 pr-1.5 font-sans text-sm font-semibold transition-all duration-300 shadow-[0_8px_28px_-8px_rgba(77,74,157,0.55)] hover:-translate-y-0.5">
                  <span>Explore smart solutions</span>
                  <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-gold group-hover:scale-105 transition-transform duration-300">
                    ${icon('ArrowRight', 'w-3.5 h-3.5', { strokeWidth: 2.25 })}
                  </span>
                </a>
                <a href="${ROUTES.contact}"
                   class="group inline-flex h-12 items-center justify-center gap-2.5 rounded-full border border-white/35 hover:border-white/70 bg-transparent hover:bg-white/[0.06] text-white px-5 font-sans text-sm font-semibold transition-all duration-300">
                  <span>Book a consultation</span>
                  ${icon('ArrowRight', 'w-3.5 h-3.5 opacity-80 group-hover:translate-x-0.5 transition-transform duration-300', { strokeWidth: 1.75 })}
                </a>
              </div>`,
              { delay: 0.14 },
            )}
          </div>

          <!-- Visual column — status cards over the living scene -->
          <div class="lg:col-span-7 xl:col-span-7 relative min-h-[320px] sm:min-h-[420px] lg:min-h-[560px]">
            <!-- Soft connector lines toward the room -->
            <svg class="absolute inset-0 w-full h-full pointer-events-none opacity-40 hidden sm:block" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <path d="M22 22 C 40 24, 48 30, 58 36" fill="none" stroke="rgba(143,141,240,0.55)" stroke-width="0.35"/>
              <path d="M42 36 C 52 40, 60 46, 70 52" fill="none" stroke="rgba(143,141,240,0.4)" stroke-width="0.35"/>
              <path d="M24 54 C 38 58, 50 62, 64 68" fill="none" stroke="rgba(143,141,240,0.35)" stroke-width="0.35"/>
            </svg>

            ${STATUS_CARDS.map((card, index) =>
              reveal(
                `<div class="ha-status-card relative rounded-2xl p-px shadow-[0_12px_40px_-16px_rgba(0,0,0,0.55)] min-w-42">
                  <span class="ha-status-card__led" aria-hidden="true"></span>
                  <div class="relative z-10 flex items-center gap-3 rounded-[15px] bg-[#0a0a12]/75 backdrop-blur-md px-3.5 py-2.5">
                    <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold/90 text-white shadow-[0_0_18px_rgba(106,103,204,0.45)]">
                      ${icon(card.icon, 'w-4 h-4', { strokeWidth: 1.75 })}
                    </div>
                    <div class="flex flex-col min-w-0 leading-tight">
                      <span class="font-sans text-[13px] font-semibold text-white">${esc(card.label)}</span>
                      <span class="eyebrow text-white/55 mt-0.5">${esc(card.status)}</span>
                    </div>
                  </div>
                </div>`,
                { delay: 0.18 + index * 0.08, className: `absolute ${card.className} z-10` },
              ),
            ).join('')}
          </div>
        </div>
      </div>
    </section>`;
}

/* ═══════════════════════ Intelligent ecosystem (elliptical orbit) ═══════════════════════ */

/** Ellipse geometry in % of the stage (matches the SVG viewBox 0–100). */
const ORBIT = { cx: 50, cy: 50, rx: 42, ry: 38 };
/** Dwell time per orbit node — slow clockwise highlight. */
const ORBIT_ACTIVE_MS = 3200;

function orbitPoint(angleDeg) {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: ORBIT.cx + ORBIT.rx * Math.cos(rad), y: ORBIT.cy + ORBIT.ry * Math.sin(rad) };
}

export function intelligentEcosystemShowcase() {
  return `
    <section class="relative bg-surface-alt text-cream overflow-hidden">
      <div class="container-page py-16 md:py-24 lg:py-28">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 xl:gap-14 items-center">
          <!-- Left — copy + pillars -->
          <div class="lg:col-span-5 flex flex-col gap-8 md:gap-10">
            ${reveal(`<h2 class="heading-2 max-w-md">${esc(ECOSYSTEM_COPY.title)}</h2>`)}
            ${reveal(`<p class="body max-w-sm">${esc(ECOSYSTEM_COPY.body)}</p>`, { delay: 0.06 })}
            ${reveal(
              `<ul class="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 pt-2">
                ${ECOSYSTEM_PILLARS.map(
                  (pillar) => `
                  <li class="flex flex-col items-center text-center gap-2.5 rounded-xl border border-border/70 bg-white/70 dark:bg-white/[0.04] px-2.5 py-3.5 h-full min-h-[96px]">
                    <span class="flex h-7 w-7 shrink-0 items-center justify-center">${icon(pillar.icon, 'w-5 h-5 text-gold', { strokeWidth: 1.5 })}</span>
                    <span class="font-sans text-xs text-text-dim leading-snug min-h-[2.6em] flex items-start justify-center">${esc(pillar.label)}</span>
                  </li>`,
                ).join('')}
              </ul>`,
              { delay: 0.1 },
            )}
          </div>

          <!-- Right — bungalow + orbit -->
          <div class="lg:col-span-7">
            ${reveal(
              `<div data-component="eco-orbit" class="relative mx-auto w-full max-w-[640px] aspect-square">
                <!-- Orbital ring — same coordinate space as the nodes -->
                <svg class="absolute inset-0 w-full h-full pointer-events-none text-border-mid/80" viewBox="0 0 100 100" fill="none" aria-hidden="true">
                  <ellipse cx="${ORBIT.cx}" cy="${ORBIT.cy}" rx="${ORBIT.rx}" ry="${ORBIT.ry}" stroke="currentColor" stroke-width="0.3" class="ecosystem-orbit-ring"/>
                </svg>

                <!-- House -->
                <div class="absolute inset-[22%] sm:inset-[24%] flex items-center justify-center pointer-events-none">
                  <img src="/media/images/home-automation/bunglow.png" alt="Modern smart home bungalow with warm interior lighting"
                       class="w-full h-full object-contain drop-shadow-[0_28px_40px_rgba(0,0,0,0.18)]" loading="lazy">
                </div>

                <!-- Orbit nodes — icon centers sit on the ellipse -->
                ${ECOSYSTEM_FEATURES.map((feature, index) => {
                  const { x, y } = orbitPoint(feature.angle);
                  const isActive = index === 0;
                  return `
                  <div data-eco-node="${index}" class="ecosystem-orbit-node absolute z-10${isActive ? ' is-active' : ''}"
                       style="left:${x}%;top:${y}%;animation-delay:${index * 0.12}s;z-index:${isActive ? 20 : 10}">
                    <div class="relative">
                      <div class="ecosystem-orbit-node__icon flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-white border border-border shadow-[0_4px_14px_rgba(0,0,0,0.06)]">
                        ${icon(feature.icon, 'ecosystem-orbit-node__glyph w-4 h-4 text-gold', { strokeWidth: 1.6 })}
                      </div>
                      <span class="ecosystem-orbit-node__label absolute top-[calc(100%+12px)] left-1/2 w-[5.5rem] -ml-[2.75rem] font-sans text-xs text-center text-text-dim leading-tight pointer-events-none">${esc(feature.label)}</span>
                    </div>
                  </div>`;
                }).join('')}
              </div>`,
              { delay: 0.08 },
            )}
          </div>
        </div>
      </div>
    </section>`;
}

registerComponent('eco-orbit', (stage) => {
  const nodes = [...stage.querySelectorAll('[data-eco-node]')];
  let index = 0;
  let timer;

  const show = () =>
    nodes.forEach((node, i) => {
      node.classList.toggle('is-active', i === index);
      node.style.zIndex = i === index ? 20 : 10;
    });

  const start = () => {
    if (timer != null) return;
    timer = window.setInterval(() => {
      index = (index + 1) % nodes.length;
      show();
    }, ORBIT_ACTIVE_MS);
  };
  const stop = () => {
    window.clearInterval(timer);
    timer = undefined;
  };

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const observer = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()), { threshold: 0.2 });
  observer.observe(stage);
  return () => {
    observer.disconnect();
    stop();
  };
});

/* ═══════════════════════ Photon mesh ═══════════════════════ */

const MESH = { cx: 50, cy: 50, r: 40 };

function polar(angleDeg, radius = MESH.r) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: Number((MESH.cx + radius * Math.cos(rad)).toFixed(3)),
    y: Number((MESH.cy + radius * Math.sin(rad)).toFixed(3)),
  };
}

function meshTickMarks() {
  const lines = Array.from({ length: 72 }, (_, i) => {
    const angle = (i * 5 * Math.PI) / 180;
    const major = i % 6 === 0;
    const inner = major ? 45.2 : 46.6;
    const outer = 48.4;
    const f = (n) => Number(n.toFixed(3));
    return `<line x1="${f(MESH.cx + inner * Math.cos(angle))}" y1="${f(MESH.cy + inner * Math.sin(angle))}" x2="${f(MESH.cx + outer * Math.cos(angle))}" y2="${f(MESH.cy + outer * Math.sin(angle))}" stroke="currentColor" stroke-width="${major ? 0.35 : 0.18}" stroke-linecap="round" opacity="${major ? 0.9 : 0.45}"/>`;
  });
  return `<g class="text-white/25">${lines.join('')}</g>`;
}

function photonReadout(feature, index) {
  return `
    <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gold shadow-[0_0_24px_rgba(143,141,240,0.45)]">
      ${icon(feature.icon, 'w-5 h-5 text-white', { strokeWidth: 1.6 })}
    </span>
    <div class="min-w-0 flex-1">
      <p class="eyebrow text-[#A7A4F2]">Cue ${pad(index + 1)} / ${pad(ECOSYSTEM_FEATURES.length)}</p>
      <p class="font-display text-2xl text-white font-semibold tracking-tight mt-1 leading-tight">${esc(feature.label)}</p>
      <p class="eyebrow text-white/65 mt-1.5">${esc(feature.cue)}</p>
    </div>`;
}

export function ecosystemPhotonMesh() {
  const id = uid();
  const beamId = `photon-beam-${id}`;
  const glowId = `photon-glow-${id}`;
  const active = ECOSYSTEM_FEATURES[0];
  const beam = polar(active.angle, MESH.r);
  const beamInner = polar(active.angle, 18);

  return `
    <section class="relative bg-[#050508] text-white overflow-hidden">
      <div class="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_70%_50%_at_75%_50%,rgba(106,103,204,0.12),transparent_60%)]"></div>
      <div class="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_50%_40%_at_20%_80%,rgba(255,186,92,0.06),transparent_55%)]"></div>

      <div class="relative container-page py-16 md:py-24 lg:py-28">
        ${reveal(`
          <p class="eyebrow text-[#A7A4F2]">${esc(ECOSYSTEM_MESH_COPY.eyebrow)}</p>
          <p class="font-sans text-sm text-white/65 mt-2 max-w-md">${esc(ECOSYSTEM_MESH_COPY.intro)}</p>`)}

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 xl:gap-14 items-center mt-10 md:mt-14">
          <div class="lg:col-span-5 flex flex-col gap-8 md:gap-10">
            ${reveal(`<h2 class="heading-2 text-white max-w-md">${esc(ECOSYSTEM_MESH_COPY.title)}</h2>`)}
            ${reveal(`<p class="body text-white/70 max-w-sm">${esc(ECOSYSTEM_MESH_COPY.body)}</p>`, { delay: 0.06 })}
            ${reveal(
              `<div class="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-5">
                <div class="photon-mesh__readout-led" aria-hidden="true"></div>
                <div data-pm-readout class="relative z-10 flex items-start gap-4">${photonReadout(active, 0)}</div>
              </div>`,
              { delay: 0.1 },
            )}
            ${reveal(
              `<ul class="grid grid-cols-2 gap-2.5">
                ${ECOSYSTEM_PILLARS.map(
                  (pillar) => `
                  <li class="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-3">
                    ${icon(pillar.icon, 'w-4 h-4 text-[#A7A4F2] shrink-0 mt-0.5', { strokeWidth: 1.5 })}
                    <span class="flex flex-col gap-0.5 min-w-0">
                      <span class="eyebrow text-[#A7A4F2]">${esc(pillar.cue)}</span>
                      <span class="font-sans text-[13px] text-white/65 leading-snug">${esc(pillar.label)}</span>
                    </span>
                  </li>`,
                ).join('')}
              </ul>`,
              { delay: 0.14 },
            )}
          </div>

          <div class="lg:col-span-7">
            ${reveal(
              `<div data-component="photon-mesh" class="photon-mesh relative mx-auto w-full max-w-[640px] aspect-square">
                <div class="photon-mesh__frame pointer-events-none" aria-hidden="true">
                  <span class="photon-mesh__corner photon-mesh__corner--tr"></span>
                  <span class="photon-mesh__corner photon-mesh__corner--bl"></span>
                </div>
                <div class="photon-mesh__hearth pointer-events-none" aria-hidden="true"></div>
                <div class="photon-mesh__scan pointer-events-none" aria-hidden="true"></div>

                <p class="eyebrow absolute top-3 left-4 text-white/60 pointer-events-none">Ø 640 · ${ECOSYSTEM_FEATURES.length} emitters</p>
                <p class="eyebrow absolute top-3 right-4 text-white/60 pointer-events-none">2700–6000K</p>

                <svg class="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" fill="none" aria-hidden="true">
                  <defs>
                    <linearGradient id="${beamId}" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stop-color="#FFBA5C" stop-opacity="0.15"/>
                      <stop offset="55%" stop-color="#8F8DF0" stop-opacity="0.85"/>
                      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="1"/>
                    </linearGradient>
                    <filter id="${glowId}" x="-40%" y="-40%" width="180%" height="180%">
                      <feGaussianBlur stdDeviation="0.7" result="blur"/>
                      <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
                    </filter>
                  </defs>

                  ${meshTickMarks()}

                  <circle cx="${MESH.cx}" cy="${MESH.cy}" r="22" class="text-white/10" stroke="currentColor" stroke-width="0.2"/>
                  <circle cx="${MESH.cx}" cy="${MESH.cy}" r="31" class="text-gold/25" stroke="currentColor" stroke-width="0.22" stroke-dasharray="0.8 1.8"/>
                  <circle cx="${MESH.cx}" cy="${MESH.cy}" r="${MESH.r}" class="text-white/20" stroke="currentColor" stroke-width="0.28"/>

                  <line data-pm-beam x1="${beamInner.x}" y1="${beamInner.y}" x2="${beam.x}" y2="${beam.y}"
                        stroke="url(#${beamId})" stroke-width="0.55" stroke-linecap="round" filter="url(#${glowId})" class="photon-mesh__beam"/>
                </svg>

                <div class="absolute inset-[24%] sm:inset-[26%] flex items-center justify-center pointer-events-none">
                  <img src="/media/images/home-automation/bunglow.png" alt="Modern smart home bungalow with warm interior lighting"
                       class="w-full h-full object-contain drop-shadow-[0_0_48px_rgba(255,186,92,0.22)]" loading="lazy">
                </div>

                ${ECOSYSTEM_FEATURES.map((feature, i) => {
                  const { x, y } = polar(feature.angle);
                  return `
                  <button type="button" data-pm-die="${i}" class="photon-mesh__die absolute z-10${i === 0 ? ' is-active' : ''}"
                          style="left:${x}%;top:${y}%" aria-pressed="${i === 0}" aria-label="${esc(feature.label)}">
                    <span class="photon-mesh__die-core">${icon(feature.icon, 'w-3.5 h-3.5 sm:w-4 sm:h-4', { strokeWidth: 1.7 })}</span>
                  </button>`;
                }).join('')}
              </div>`,
              { delay: 0.08 },
            )}
          </div>
        </div>
      </div>
    </section>`;
}

registerComponent('photon-mesh', (stage) => {
  const readout = stage.closest('section').querySelector('[data-pm-readout]');
  const dies = [...stage.querySelectorAll('[data-pm-die]')];
  let beam = stage.querySelector('[data-pm-beam]');

  const update = (index) => {
    const feature = ECOSYSTEM_FEATURES[index];
    readout.innerHTML = photonReadout(feature, index);

    const outer = polar(feature.angle, MESH.r);
    const inner = polar(feature.angle, 18);
    // Replace the node so the beam's draw-in animation replays (the original used key={active.id}).
    const fresh = beam.cloneNode(false);
    fresh.setAttribute('x1', inner.x);
    fresh.setAttribute('y1', inner.y);
    fresh.setAttribute('x2', outer.x);
    fresh.setAttribute('y2', outer.y);
    beam.replaceWith(fresh);
    beam = fresh;

    dies.forEach((die, i) => {
      die.classList.toggle('is-active', i === index);
      die.setAttribute('aria-pressed', String(i === index));
    });
  };

  const cycle = visibleCycle(stage, ECOSYSTEM_FEATURES.length, ECOSYSTEM_CYCLE_MS, update);
  dies.forEach((die, i) => die.addEventListener('click', () => cycle.select(i)));
  return () => cycle.destroy();
});

/* ═══════════════════════ Luminous spectrum ═══════════════════════ */

function spectrumReadout(feature, index) {
  return `
    <span class="spectrum__active-icon">${icon(feature.icon, 'w-6 h-6 sm:w-7 sm:h-7 text-white', { strokeWidth: 1.3 })}</span>
    <div class="min-w-0">
      <p class="eyebrow text-[#A7A4F2] mb-1">Active zone · ${pad(index + 1)}/${pad(ECOSYSTEM_FEATURES.length)}</p>
      <p class="font-display text-xl sm:text-2xl text-white font-semibold tracking-tight leading-tight">${esc(feature.label)}</p>
      <p class="eyebrow text-white/60 mt-1">${esc(feature.cue)}</p>
    </div>`;
}

export function ecosystemLuminousSpectrum() {
  const active = ECOSYSTEM_FEATURES[0];
  return `
    <section class="relative bg-[#030306] text-white overflow-hidden border-t border-white/[0.03]">
      <div class="absolute inset-0 pointer-events-none">
        <div class="absolute inset-0 bg-[radial-gradient(ellipse_100%_60%_at_50%_100%,rgba(106,103,204,0.12),transparent_60%)]"></div>
        <div class="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-gold-light/30 to-transparent"></div>
      </div>

      <div data-component="spectrum" class="relative container-page pt-16 pb-8 md:pt-24 md:pb-12 lg:pt-28 lg:pb-16">
        <div class="text-center mb-12 md:mb-16">
          ${reveal(`
            <p class="eyebrow text-[#A7A4F2] mb-4">${esc(ECOSYSTEM_SPECTRUM_COPY.eyebrow)}</p>
            <h2 class="heading-2 text-white max-w-2xl mx-auto">${esc(ECOSYSTEM_SPECTRUM_COPY.title)}</h2>`)}
          ${reveal(`<p class="body text-white/70 max-w-lg mx-auto mt-5">${esc(ECOSYSTEM_SPECTRUM_COPY.body)}</p>`, { delay: 0.06 })}
        </div>

        ${reveal(
          `<div class="spectrum relative mx-auto max-w-5xl">
            <div class="spectrum__source relative flex justify-center mb-8 md:mb-12">
              <div class="spectrum__home relative">
                <div class="spectrum__home-glow" aria-hidden="true"></div>
                <img src="/media/images/home-automation/bunglow.png" alt="Modern smart home" class="relative z-10 h-32 sm:h-40 md:h-48 lg:h-56 w-auto object-contain" loading="lazy">
                <div class="spectrum__beam" aria-hidden="true"></div>
              </div>
            </div>

            <div class="spectrum__bar relative">
              <div class="spectrum__track" aria-hidden="true"></div>
              <div data-sp-glow class="spectrum__active-glow" style="left:0%" aria-hidden="true"></div>

              <ul class="spectrum__zones relative flex justify-between items-stretch">
                ${ECOSYSTEM_FEATURES.map(
                  (feature, i) => `
                  <li class="spectrum__zone-wrapper flex-1 flex justify-center">
                    <button type="button" data-sp-zone="${i}" aria-pressed="${i === 0}" class="spectrum__zone group${i === 0 ? ' is-active' : ''}">
                      <span class="spectrum__zone-beam" aria-hidden="true"></span>
                      <span class="spectrum__zone-node">${icon(feature.icon, 'w-4 h-4 sm:w-5 sm:h-5', { strokeWidth: 1.5 })}</span>
                      <span class="spectrum__zone-label">${esc(feature.label)}</span>
                      <span class="spectrum__zone-index">${pad(i + 1)}</span>
                    </button>
                  </li>`,
                ).join('')}
              </ul>
            </div>

            <div class="spectrum__readout relative mt-10 md:mt-14">
              <div class="flex flex-col sm:flex-row sm:items-center gap-6 sm:gap-10">
                <div data-sp-readout class="spectrum__active-display flex items-center gap-4 sm:gap-5">${spectrumReadout(active, 0)}</div>

                <div class="hidden sm:block w-px h-16 bg-gradient-to-b from-transparent via-white/10 to-transparent"></div>

                <ul class="flex flex-wrap gap-x-6 gap-y-3 sm:gap-x-8">
                  ${ECOSYSTEM_PILLARS.map(
                    (pillar) => `
                    <li class="spectrum__pillar flex items-center gap-2.5">
                      ${icon(pillar.icon, 'w-3.5 h-3.5 text-[#A7A4F2]/60', { strokeWidth: 1.5 })}
                      <span class="eyebrow text-white/60">${esc(pillar.label)}</span>
                    </li>`,
                  ).join('')}
                </ul>
              </div>
            </div>
          </div>`,
          { delay: 0.1 },
        )}

        ${reveal(
          `<p class="text-center font-sans text-[13px] text-white/60 mt-12 md:mt-16 max-w-md mx-auto">${esc(ECOSYSTEM_SPECTRUM_COPY.footnote)}</p>`,
          { delay: 0.16 },
        )}
      </div>
    </section>`;
}

registerComponent('spectrum', (stage) => {
  const readout = stage.querySelector('[data-sp-readout]');
  const glow = stage.querySelector('[data-sp-glow]');
  const zones = [...stage.querySelectorAll('[data-sp-zone]')];

  const update = (index) => {
    readout.innerHTML = spectrumReadout(ECOSYSTEM_FEATURES[index], index);
    glow.style.left = `${(index / (ECOSYSTEM_FEATURES.length - 1)) * 100}%`;
    zones.forEach((zone, i) => {
      zone.classList.toggle('is-active', i === index);
      zone.setAttribute('aria-pressed', String(i === index));
    });
  };

  const cycle = visibleCycle(stage, ECOSYSTEM_FEATURES.length, ECOSYSTEM_CYCLE_MS, update);
  zones.forEach((zone, i) => zone.addEventListener('click', () => cycle.select(i)));
  return () => cycle.destroy();
});

/* ═══════════════════════ Control modes ═══════════════════════ */

export function controlModesShowcase() {
  return `
    <section class="relative bg-[#030303] text-white border-y border-white/[0.06] overflow-hidden">
      <div class="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_20%_50%,rgba(106,103,204,0.06),transparent)] pointer-events-none"></div>

      <div class="relative container-page py-16 md:py-24 lg:py-28">
        <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,300px)_1fr] xl:grid-cols-[minmax(0,340px)_1fr] gap-10 lg:gap-10 xl:gap-12 items-stretch">
          <!-- Left — intro copy -->
          ${reveal(
            `<div class="flex flex-col justify-between gap-10 lg:min-h-0 h-full">
              <div class="flex flex-col gap-6">
                <h2 class="heading-2 text-white">Control your home, <span class="text-[#A7A4F2]">your way</span></h2>
              </div>

              <div class="flex flex-col gap-4">
                <h3 class="heading-3 text-white">Works with</h3>
                <div class="grid grid-cols-3 gap-2.5">
                  ${VOICE_INTEGRATIONS.map(
                    (integration) => `
                    <div class="flex flex-col items-center gap-2.5 rounded-2xl border border-white/10 bg-white/[0.04] px-2 py-3.5 text-center">
                      <div class="w-10 h-10 shrink-0 flex items-center justify-center rounded-full bg-white/[0.06] border border-white/10">
                        <img src="${esc(integration.icon)}" alt="" width="28" height="28" loading="lazy" class="w-7 h-7 object-contain" aria-hidden="true">
                      </div>
                      <span class="font-sans text-[13px] font-semibold text-white leading-snug">${esc(integration.title)}</span>
                    </div>`,
                  ).join('')}
                </div>
              </div>
            </div>`,
            { className: 'h-full' },
          )}

          <!-- Right — control mode cards (1×4 row) -->
          <div class="min-w-0">
            <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
              ${CONTROL_MODES.map((mode, idx) =>
                reveal(
                  `<article class="group flex flex-col h-full min-h-[360px] border border-white/12 bg-white/[0.03] hover:border-gold/40 hover:bg-white/[0.06] transition-all duration-500 rounded-2xl overflow-hidden">
                    <div class="p-3.5 pb-0">
                      <div class="w-8 h-8 rounded-full bg-gold flex items-center justify-center shadow-[0_0_16px_rgba(106,103,204,0.35)]">
                        ${icon(mode.icon, 'w-3.5 h-3.5 text-white', { strokeWidth: 1.75 })}
                      </div>
                    </div>

                    <div class="flex-1 flex items-center justify-center px-3 py-4 min-h-[200px]">
                      <img src="${esc(mode.image)}" alt="${esc(mode.title)}" loading="lazy" referrerpolicy="no-referrer"
                           class="h-full max-h-[200px] w-full object-contain opacity-95 group-hover:opacity-100 group-hover:scale-[1.04] transition-all duration-700 ease-out-expo">
                    </div>

                    <div class="p-3.5 pt-0 mt-auto flex flex-col gap-1.5">
                      <h3 class="card-title text-base text-white leading-snug group-hover:text-[#A7A4F2] transition-colors duration-300">${esc(mode.title)}</h3>
                      <p class="font-sans text-[13px] text-white/65 leading-snug">${esc(mode.description)}</p>
                    </div>
                  </article>`,
                  { delay: idx * 0.08, className: 'h-full min-w-0' },
                ),
              ).join('')}
            </div>
          </div>
        </div>
      </div>
    </section>`;
}

/* ═══════════════════════ Smart solutions ═══════════════════════ */

export function smartSolutionsShowcase() {
  return `
    <section id="smart-solutions" class="bg-surface-alt border-b border-border/40">
      <div class="container-page py-16 md:py-24 lg:py-28">
        <!-- Section header -->
        <div class="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-10 md:mb-12">
          ${reveal(`<div class="flex flex-col gap-6"><h2 class="heading-2">Smart solutions for <span class="text-gold">every need</span></h2></div>`)}
          ${reveal(`<a href="${ROUTES.products}" class="link-arrow group shrink-0"><span>View all products</span>${icon('ArrowRight', 'h-4 w-4')}</a>`)}
        </div>

        <!-- 2×2 card grid -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          ${SMART_SOLUTIONS.map((solution, idx) =>
            reveal(
              `<a href="${esc(solution.href)}"
                  class="group relative flex flex-col h-full min-h-[280px] sm:min-h-[300px] rounded-2xl overflow-hidden border border-border bg-surface hover:border-gold/50 hover:shadow-hover hover:-translate-y-1 transition-all duration-500">
                <img src="${esc(solution.image)}" alt="${esc(solution.title)}" loading="lazy" referrerpolicy="no-referrer"
                     class="absolute inset-0 w-full h-full object-cover opacity-70 dark:opacity-80 group-hover:opacity-90 dark:group-hover:opacity-95 group-hover:scale-105 transition-all duration-700 ease-out-expo">

                <!-- Light: pale wash for black type · Dark: deep wash for white type -->
                <div class="absolute inset-0 bg-gradient-to-t from-white via-white/85 from-0% via-25% to-transparent to-45% dark:from-[#030303] dark:via-black/65 dark:from-0% dark:via-25% dark:to-transparent dark:to-45%"></div>

                <div class="relative mt-auto p-4 sm:p-5 flex items-end justify-between gap-4">
                  <div class="flex items-start gap-3 min-w-0">
                    <div class="w-9 h-9 shrink-0 rounded-full bg-gold flex items-center justify-center shadow-[0_0_16px_rgba(77,74,157,0.35)] dark:shadow-[0_0_16px_rgba(77,74,157,0.4)]">
                      ${icon(solution.icon, 'w-[15px] h-[15px] text-white', { strokeWidth: 1.75 })}
                    </div>
                    <div class="flex flex-col gap-1 min-w-0 pt-0.5">
                      <h3 class="card-title text-base text-black dark:text-white leading-snug group-hover:text-gold dark:group-hover:text-gold-light transition-colors duration-300">${esc(solution.title)}</h3>
                      <p class="font-sans text-[13px] text-black/70 dark:text-white/55 leading-snug">${esc(solution.subtitle)}</p>
                    </div>
                  </div>

                  <div class="w-9 h-9 shrink-0 rounded-full bg-white dark:bg-white border border-border/60 dark:border-transparent flex items-center justify-center group-hover:bg-gold group-hover:border-gold group-hover:scale-110 transition-all duration-300 shadow-sm">
                    ${icon('ArrowRight', 'w-3.5 h-3.5 text-black group-hover:text-white transition-colors duration-300', { strokeWidth: 2 })}
                  </div>
                </div>
              </a>`,
              { delay: (idx % 2) * 0.08, className: 'h-full' },
            ),
          ).join('')}
        </div>
      </div>
    </section>`;
}
