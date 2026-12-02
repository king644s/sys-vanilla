import { LIGHTING_COMPARISONS } from '../data/lightingComparisons.js';
import { ROUTES } from '../lib/routes.js';
import { quoteHref } from '../lib/site.js';
import { button, esc, icon, reveal, sectionHeader } from '../ui.js';
import { breadcrumbs } from '../components/breadcrumbs.js';
import { kelvinSlider } from '../components/kelvin.js';
import { kelvinOrb } from '../components/orbit-3d.js';
import { tripleImageCompare } from '../components/triple-compare.js';

const FEATURES = [
  {
    icon: 'Zap',
    title: 'Flicker-free dimming',
    body: 'Ordinary LEDs flicker when dimmed, causing eye strain. SYSlight uses high-frequency, ripple-free drivers so light stays steady at every level.',
  },
  {
    icon: 'Network',
    title: 'DALI, Casambi and smart-home ready',
    body: 'Compatible with DALI-2, 0–10V and Casambi Bluetooth mesh, and with Control4, Crestron and popular voice assistants.',
  },
  {
    icon: 'Sun',
    title: 'Dual-chip tunable cores',
    body: 'Warm 2200K and cool 6500K chips share one micro-lens, so colour stays even across the beam while you tune between them.',
  },
];

export function render({ view }) {
  return `
    <div class="transition-page-enter">
      ${breadcrumbs(view)}

      <section class="container-page pb-4 pt-4">
        ${sectionHeader({
          as: 'h1',
          eyebrow: 'Smart lights',
          title: 'Tune the light to the moment',
          description: 'Tunable-white fixtures that move from warm evening glow to crisp daylight — for homes, hotels and workplaces.',
          action: button({ variant: 'primary', href: quoteHref('Smart lighting'), children: `Plan smart lighting ${icon('ArrowRight', 'h-4 w-4')}` }),
        })}
      </section>

      <!-- Interactive simulator -->
      <section class="container-page">
        <div class="card grid grid-cols-1 items-center gap-8 overflow-hidden p-6 md:p-10 lg:grid-cols-12 lg:gap-12">
          <div class="flex h-[360px] items-center justify-center md:h-[440px] lg:col-span-6">${kelvinOrb()}</div>
          <div class="flex flex-col gap-6 lg:col-span-6">
            <div>
              <span class="eyebrow">Try it</span>
              <h2 class="heading-2 mt-2">Colour temperature simulator</h2>
              <p class="body mt-3 max-w-lg">Drag the slider to see how one fixture shifts from cosy amber to focused daylight in real time.</p>
            </div>
            <div class="rounded-lg border border-border bg-surface-alt p-6">${kelvinSlider()}</div>
          </div>
        </div>
      </section>

      <!-- Features -->
      <section class="section">
        <div class="container-page">
          ${sectionHeader({ eyebrow: 'Engineering', title: 'What makes it work' })}
          <div class="grid grid-cols-1 gap-5 md:grid-cols-3">
            ${FEATURES.map((f, i) =>
              reveal(
                `<div class="card h-full p-7">
                  <span class="flex h-10 w-10 items-center justify-center rounded-sm bg-accent-soft text-gold">${icon(f.icon, 'h-5 w-5')}</span>
                  <h3 class="heading-3 mt-5">${esc(f.title)}</h3>
                  <p class="mt-2 text-sm leading-relaxed text-text-dim">${esc(f.body)}</p>
                </div>`,
                { delay: i * 0.08 },
              ),
            ).join('')}
          </div>
        </div>
      </section>

      <!-- Before / after -->
      <section class="section border-t border-border bg-void-dark">
        <div class="container-page">
          ${sectionHeader({
            align: 'center',
            eyebrow: 'Before and after',
            title: 'Same room, different mood',
            description: 'Drag each handle to compare three spaces under different light.',
          })}
          ${tripleImageCompare([...LIGHTING_COMPARISONS])}
          <p class="mx-auto mt-6 max-w-2xl text-center text-[13px] text-text-ghost">Tunable white keeps architecture, finishes and layout unchanged — only the warmth, depth and atmosphere of the space shift.</p>
        </div>
      </section>

      <!-- CTA -->
      <section class="section">
        <div class="container-page">
          <div class="card flex flex-col gap-6 bg-surface-alt border-transparent p-8 md:flex-row md:items-center md:justify-between md:p-12">
            <div class="max-w-xl">
              <h2 class="heading-2">Planning smart controls?</h2>
              <p class="body mt-2">Our team programmes DALI drivers to work with your building automation. Talk to us during pre-wiring so the right drivers are specified.</p>
            </div>
            <div class="flex flex-wrap gap-3">
              ${button({ variant: 'primary', href: quoteHref('Smart lighting'), children: 'Talk to our team' })}
              ${button({ variant: 'secondary', href: ROUTES.homeAutomation, children: 'Home automation' })}
            </div>
          </div>
        </div>
      </section>
    </div>`;
}
