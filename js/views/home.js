import { CATEGORIES, PRODUCTS, PROJECTS, TESTIMONIALS } from '../data.js';
import { ROUTES } from '../lib/routes.js';
import { quoteHref } from '../lib/site.js';
import { buildWhatsAppUrl } from '../lib/whatsapp.js';
import { button, esc, icon, reveal, sectionHeader } from '../ui.js';
import { categoryCard, productCard, projectCard } from '../components/cards.js';
import { productFAQ } from '../components/faq.js';
import { testimonialsCarousel } from '../components/testimonials.js';

const STATS = [
  { value: '30+', label: 'Years of engineering' },
  { value: 'CRI 92+', label: 'True colour rendering' },
  { value: '2700–6500K', label: 'Tunable white range' },
  { value: '100%', label: 'Made in India' },
];

const AUDIENCES = [
  {
    icon: 'House',
    eyebrow: 'For homeowners',
    title: 'Light your home beautifully',
    points: [
      'Help choosing fixtures, room by room',
      'Smart lights and home automation',
      'See it working at our Mumbai experience centre',
    ],
    primary: { label: 'Explore smart living', href: ROUTES.smartLights },
    secondary: {
      label: 'Chat on WhatsApp',
      href: buildWhatsAppUrl('Hello SYSlight, I would like help choosing lighting for my home.'),
      external: true,
    },
  },
  {
    icon: 'DraftingCompass',
    eyebrow: 'For architects and trade',
    title: 'Specify with confidence',
    points: [
      'Spec sheets, IES files and Dialux support',
      'Custom beam angles, finishes and drivers',
      'Project pricing for contractors and dealers',
    ],
    primary: { label: 'For professionals', href: ROUTES.professionals },
    secondary: { label: 'Request a quote', href: quoteHref(), external: false },
  },
];

export function render() {
  const bestsellers = PRODUCTS.filter((p) => p.isBestseller).slice(0, 8);
  const featuredProjects = PROJECTS.slice(0, 3);

  const heroStats = [STATS[0], STATS[1], STATS[3]]
    .map(
      (s) => `
      <div>
        <p class="stat-value text-2xl">${esc(s.value)}</p>
        <p class="stat-label mt-1">${esc(s.label)}</p>
      </div>`,
    )
    .join('');

  const audiences = AUDIENCES.map((a, idx) =>
    reveal(
      `<div class="card h-full p-card-xl md:p-10 ${idx === 1 ? 'bg-surface-alt border-transparent' : ''}">
        <span class="flex h-11 w-11 items-center justify-center rounded-sm bg-accent-soft text-gold">${icon(a.icon, 'h-5 w-5')}</span>
        <p class="eyebrow mt-6">${esc(a.eyebrow)}</p>
        <h2 class="heading-2 mt-2 md:text-[2rem]">${esc(a.title)}</h2>
        <ul class="mt-6 flex flex-col gap-3">
          ${a.points.map((p) => `<li class="flex items-start gap-3 text-[15px] text-text-dim">${icon('Check', 'mt-0.5 h-4 w-4 shrink-0 text-gold')}${esc(p)}</li>`).join('')}
        </ul>
        <div class="mt-8 flex flex-wrap gap-3">
          ${button({ variant: 'primary', href: a.primary.href, children: `${esc(a.primary.label)} ${icon('ArrowRight', 'h-4 w-4')}` })}
          ${button({ variant: 'secondary', href: a.secondary.href, external: a.secondary.external, children: esc(a.secondary.label) })}
        </div>
      </div>`,
      { delay: idx * 0.1 },
    ),
  ).join('');

  const smartFeatures = [
    { icon: 'Sliders', label: 'Smooth tuning' },
    { icon: 'Sparkles', label: 'Flicker-free' },
    { icon: 'Layers', label: 'Saved scenes' },
  ]
    .map((f) => `<li class="flex items-center gap-2.5 text-sm text-white/85">${icon(f.icon, 'h-4 w-4 text-[#A7A4F2]')}${esc(f.label)}</li>`)
    .join('');

  const scenes = [
    { k: '2700K', c: '#FFB46B', l: 'Evening' },
    { k: '4000K', c: '#FFF1DE', l: 'Living' },
    { k: '6500K', c: '#DCE8FF', l: 'Focus' },
  ]
    .map(
      (s) => `
      <div class="rounded-md border border-white/10 p-4">
        <span class="block h-8 w-8 rounded-full" style="background:${s.c};box-shadow:0 0 24px 4px ${s.c}55"></span>
        <p class="mt-4 text-sm font-semibold">${esc(s.l)}</p>
        <p class="font-mono text-xs text-white/60">${esc(s.k)}</p>
      </div>`,
    )
    .join('');

  return `
    <div class="transition-page-enter">
      <!-- 1. Hero -->
      <section class="relative overflow-hidden border-b border-border">
        <div class="container-page grid items-center gap-12 py-14 md:py-20 lg:grid-cols-12 lg:gap-16 lg:py-24">
          <div class="lg:col-span-6 flex flex-col">
            ${reveal(`<span class="chip chip-accent self-start"><span class="h-1.5 w-1.5 rounded-full bg-gold"></span>Architectural LED lighting · Mumbai</span>`, { delay: 0.1 })}
            ${reveal(`<h1 class="display-1 mt-6">Focused brilliance <span class="text-gold">for every corner.</span></h1>`, { delay: 0.2 })}
            ${reveal(
              `<p class="lead mt-6 max-w-lg">Premium Indian-made LED luminaires for homes, hotels, offices and retail — engineered for true colour, glare-free comfort and smart control.</p>`,
              { delay: 0.3 },
            )}
            ${reveal(
              `<div class="mt-8 flex flex-wrap gap-3">
                ${button({ variant: 'primary', size: 'lg', href: ROUTES.products, children: `Browse products ${icon('ArrowRight', 'h-4 w-4')}` })}
                ${button({ variant: 'secondary', size: 'lg', href: quoteHref(), children: 'Get a quote' })}
              </div>`,
              { delay: 0.4 },
            )}
          </div>

          <div class="lg:col-span-6">
            ${reveal(
              `<div class="relative">
                <div class="aspect-[4/3] overflow-hidden rounded-xl bg-surface-alt">
                  <img src="/media/about-us/syslight-experience-center-highres.jpg" alt="SYSlight experience centre in Mumbai" class="h-full w-full object-cover">
                </div>
                <div class="card absolute -bottom-6 left-4 right-4 grid grid-cols-3 gap-4 p-4 shadow-lifted sm:left-auto sm:right-6 sm:w-[340px]">${heroStats}</div>
              </div>`,
              { delay: 0.25 },
            )}
          </div>
        </div>
      </section>

      <!-- 2. Who it's for — B2C / B2B split -->
      <section class="section pb-0">
        <div class="container-page grid gap-5 md:grid-cols-2">${audiences}</div>
      </section>

      <!-- 3. Categories -->
      <section class="section" id="home-collections-showcase">
        <div class="container-page">
          ${sectionHeader({
            eyebrow: 'Product range',
            title: 'Shop by category',
            description: 'Spotlights, tracks, downlights and linear profiles — each family engineered for a specific job in the room.',
            action: `<a href="${ROUTES.products}" class="link-arrow">View all products ${icon('ArrowRight', 'h-4 w-4')}</a>`,
          })}
          <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            ${CATEGORIES.slice(0, 6).map((category, idx) => reveal(categoryCard(category), { delay: idx * 0.06 })).join('')}
          </div>
        </div>
      </section>

      <!-- 4. Bestsellers -->
      <section class="section bg-void-dark border-y border-border">
        <div class="container-page">
          ${sectionHeader({
            eyebrow: 'Bestsellers',
            title: 'Most specified fixtures',
            description: 'Chosen again and again by designers for clean optics, precise cut-off and solid aluminium housings.',
            action: `<a href="${ROUTES.products}?bestsellers=1" class="link-arrow">All bestsellers ${icon('ArrowRight', 'h-4 w-4')}</a>`,
          })}
          <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 ${bestsellers.length % 3 === 0 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'}">
            ${bestsellers.map((product, idx) => reveal(productCard(product), { delay: idx * 0.05 })).join('')}
          </div>
        </div>
      </section>

      <!-- 5. Smart CCT -->
      <section class="section">
        <div class="container-page">
          <div class="grid items-center gap-10 overflow-hidden rounded-xl bg-[#111114] p-8 text-white md:p-14 lg:grid-cols-12">
            <div class="flex flex-col gap-5 lg:col-span-6">
              <span class="eyebrow text-[#A7A4F2]">Smart lighting</span>
              <h2 class="heading-2 text-white">One fixture. Every mood from 2700K to 6500K.</h2>
              <p class="text-[15px] leading-relaxed text-white/65 max-w-lg">Shift from crisp daylight for focus to a warm evening glow — with flicker-free dimming, saved scenes and app or voice control.</p>
              <ul class="grid grid-cols-1 gap-3 sm:grid-cols-3">${smartFeatures}</ul>
              <div class="mt-2 flex flex-wrap gap-3">
                ${button({ variant: 'inverse', href: ROUTES.smartLights, children: `Try the CCT demo ${icon('ArrowRight', 'h-4 w-4')}` })}
                <a href="${ROUTES.homeAutomation}" class="inline-flex h-11 items-center gap-2 rounded-sm px-4 text-sm font-semibold text-white/85 hover:bg-white/10">Home automation</a>
              </div>
            </div>

            <div class="lg:col-span-6">
              <div class="rounded-lg border border-white/10 bg-white/[0.03] p-6 md:p-8">
                <div class="flex justify-between text-sm text-white/60"><span>Warm</span><span>Neutral</span><span>Daylight</span></div>
                <div class="mt-3 h-3 rounded-full" style="background:linear-gradient(90deg,#FFB46B 0%,#FFE4C2 45%,#F4F7FF 75%,#CFE0FF 100%)"></div>
                <div class="mt-3 flex justify-between font-mono text-xs text-white/60"><span>2700K</span><span>4000K</span><span>6500K</span></div>
                <div class="mt-8 grid grid-cols-3 gap-3">${scenes}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 6. Heritage statement -->
      <section class="section border-t border-border">
        <div class="container-page grid gap-12 lg:grid-cols-12">
          <div class="lg:col-span-7">
            <span class="eyebrow">Our story</span>
            <blockquote class="heading-2 mt-4 font-medium leading-snug">“We built SYSlight to manufacture in Mumbai a calibre of LED lighting that outperforms any import — backed by 30 years of industrial engineering.”</blockquote>
            <p class="mt-5 text-sm text-text-dim">— Systems Creator, founders of SYSlight</p>
            <a href="${ROUTES.about}" class="link-arrow mt-8">About SYSlight ${icon('ArrowRight', 'h-4 w-4')}</a>
          </div>
          <div class="grid grid-cols-2 gap-px self-start overflow-hidden rounded-lg border border-border bg-border lg:col-span-5">
            ${STATS.map((s) => `<div class="bg-surface p-6"><p class="stat-value">${esc(s.value)}</p><p class="stat-label mt-1">${esc(s.label)}</p></div>`).join('')}
          </div>
        </div>
      </section>

      <!-- 7. Projects -->
      <section class="section bg-void-dark border-y border-border" id="home-spaces-showcase">
        <div class="container-page">
          ${sectionHeader({
            eyebrow: 'Projects',
            title: 'Where our light lives',
            description: 'Cliff-side villas, hotel lobbies and corporate offices across India.',
            action: `<a href="${ROUTES.projects}" class="link-arrow">All projects ${icon('ArrowRight', 'h-4 w-4')}</a>`,
          })}
          <div class="grid grid-cols-1 gap-5 md:grid-cols-3">
            ${featuredProjects.map((project, idx) => reveal(projectCard(project), { delay: idx * 0.08 })).join('')}
          </div>
        </div>
      </section>

      <!-- 8. Testimonials -->
      <section class="section">
        <div class="container-page">${testimonialsCarousel(TESTIMONIALS)}</div>
      </section>

      <!-- 9. FAQ -->
      ${productFAQ()}
    </div>`;
}
