import { TESTIMONIALS } from '../data.js';
import { ROUTES } from '../lib/routes.js';
import { quoteHref } from '../lib/site.js';
import { button, esc, icon, reveal } from '../ui.js';
import { breadcrumbs } from '../components/breadcrumbs.js';
import { experienceCenterPhoto } from '../components/experience-photo.js';
import { responsiveLightOrb } from '../components/light-orb.js';
import { teamSection } from '../components/team.js';
import { testimonialsCarousel } from '../components/testimonials.js';
import { timelineCardStack } from '../components/timeline.js';

const SYSTEMS_CREATOR_ABOUT = 'https://systemscreator.com/about-us/';

const BELIEFS = [
  {
    icon: 'Factory',
    title: 'Made in-house',
    body: 'Our drivers and fixtures are developed under one roof by Systems Creator. This control over engineering lets us maintain consistency across a project and support you long after installation.',
    label: 'Pillar 01 / Engineering Control',
  },
  {
    icon: 'Compass',
    title: 'Designed for specifiers',
    body: 'We speak the language of architects and interior designers. From beam direction to colour temperature to dimming, our range is built to be specified with intent, not picked off a shelf.',
    label: 'Pillar 02 / Specifier-First',
  },
  {
    icon: 'Sparkles',
    title: 'Built to adapt',
    body: 'Warm to cool, bright to intimate, manual to app-controlled. SYSlight fixtures are made to shift with the mood of a room and the needs of the people in it.',
    label: 'Pillar 03 / Adaptive Light',
  },
];

const WHY_CHOOSE = [
  { icon: 'Award', index: '01', title: 'Quality you can trust', body: 'Built on 30+ years of manufacturing discipline, every fixture is made to perform and last.' },
  { icon: 'Route', index: '02', title: 'Guidance, not just products', body: 'From first consultation to final layout, our team supports you at every step.' },
  { icon: 'DraftingCompass', index: '03', title: 'Tailored to your project', body: 'Custom lighting options shaped around your specific requirements, not a fixed menu.' },
  { icon: 'SunMoon', index: '04', title: 'Smart by design', body: 'App and voice-ready fixtures that let you personalise light effortlessly.' },
];

export function render({ view }) {
  return `
    <div class="transition-page-enter">
      ${breadcrumbs(view)}

      <!-- Block 1 — Hero -->
      <section class="container-page pb-12 pt-4">
        ${reveal(`
          <div class="max-w-3xl">
            <span class="eyebrow">About SYSlight</span>
            <h1 class="display-1 mt-4">Designed to disappear, <span class="text-gold">engineered to perform.</span></h1>
            <p class="lead mt-6 max-w-2xl">SYSlight is a premium LED lighting brand built on three decades of manufacturing heritage. We work alongside homeowners, architects and interior designers to make considered lighting the quiet backbone of beautiful spaces.</p>
          </div>`)}
      </section>

      <!-- Block 2 — The Heritage -->
      <section class="container-page pb-16">
        ${reveal(
          `<div class="card overflow-hidden grid grid-cols-1 md:grid-cols-12">
            <div class="relative md:col-span-5 h-[240px] md:h-auto min-h-[280px]">
              <img src="https://images.unsplash.com/photo-1540573133985-87b6da6d54a9?q=80&w=1200&auto=format&fit=crop" alt="Systems Creator manufacturing heritage" referrerpolicy="no-referrer" class="absolute inset-0 w-full h-full object-cover">
              <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent"></div>
              <div class="absolute bottom-6 left-6 right-6">
                <span class="eyebrow text-white/80">Mumbai, India</span>
                <h3 class="heading-3 text-white mt-1">Systems Creator HQ</h3>
              </div>
            </div>

            <div class="md:col-span-7 p-8 md:p-12 flex flex-col justify-center gap-5">
              <span class="eyebrow">Our Foundation</span>
              <h2 class="heading-2">Backed by <span class="text-gold">Systems Creator</span></h2>
              <p class="body max-w-xl">SYSlight is the lighting brand of Systems Creator, a Mumbai-based manufacturer with over 30 years of experience in power electronics and LED technology. That heritage means our fixtures are engineered in-house, not simply assembled, giving us control over quality, consistency, and the ability to build lighting around your project rather than the other way around.</p>
              <a href="${SYSTEMS_CREATOR_ABOUT}" target="_blank" rel="noopener noreferrer" class="link-arrow self-start mt-2">
                Explore the Systems Creator story ${icon('ArrowRight', 'h-4 w-4')}
              </a>
            </div>
          </div>`,
          { delay: 0.15 },
        )}
      </section>

      <!-- Block 3 — Three Pillars -->
      <section class="container-page pb-16 grid grid-cols-1 md:grid-cols-3 gap-5">
        ${BELIEFS.map((pillar, idx) =>
          reveal(
            `<div class="card p-8 h-full flex flex-col justify-between">
              <div>
                ${icon(pillar.icon, 'w-8 h-8 text-gold mb-5')}
                <h3 class="heading-3 mb-2">${esc(pillar.title)}</h3>
                <p class="body">${esc(pillar.body)}</p>
              </div>
              <span class="eyebrow text-text-dim mt-8 block">${esc(pillar.label)}</span>
            </div>`,
            { delay: 0.1 * (idx + 1) },
          ),
        ).join('')}
      </section>
    </div>

    <!-- Block 4 — Timeline (outside transition wrapper so sticky stack works) -->
    ${timelineCardStack()}

    <div class="transition-page-enter">
      <!-- Block 5 — Our Team -->
      ${teamSection()}

      <!-- Block 6 — Experience Center -->
      <section class="container-page section">
        <div class="rounded-xl bg-surface-alt p-8 md:p-14 overflow-hidden relative grid grid-cols-1 md:grid-cols-12 gap-10 items-stretch">
          <div class="md:col-span-6 flex flex-col gap-6 z-10">
            ${reveal(`
              <span class="eyebrow">See It In Person</span>
              <h2 class="heading-2 mt-2">The SYSlight <span class="text-gold">experience centre</span></h2>
              <p class="body max-w-xl mt-4">Lighting is difficult to judge on a spec sheet. At our experience centre in Goregaon West, Mumbai, you can see it work. Walk through curated ceiling setups covering every fixture type, watch a room shift from warm to cool at a touch, and understand how the right light changes a space, before a single fixture is specified.</p>
              <div class="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1">
                <span class="font-sans text-sm text-text-dim">Open for appointments</span>
                <span class="font-sans text-sm text-cream">Architects · Designers · Clients</span>
              </div>
              ${button({ variant: 'primary', className: 'self-start mt-6', href: `${ROUTES.contact}?topic=visit`, children: 'Book a visit' })}`)}
          </div>

          <div class="md:col-span-6 flex justify-center relative z-10">
            ${reveal(
              `<div class="card relative p-5 md:p-6 w-full h-full flex flex-col">
                ${experienceCenterPhoto()}
                <div class="flex items-center gap-2.5 mb-2">
                  ${icon('MapPin', 'w-4 h-4 text-gold shrink-0')}
                  <span class="eyebrow">Location</span>
                </div>
                <h3 class="heading-3 text-2xl">Goregaon West, Mumbai</h3>
              </div>`,
              { delay: 0.2, className: 'w-full h-full' },
            )}
          </div>
        </div>
      </section>

      <!-- Block 7 — Smart Lights -->
      <section class="container-page section">
        <div class="grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
          <div class="md:col-span-7 flex flex-col gap-5">
            ${reveal(`
              <span class="eyebrow">Beyond Lighting</span>
              <h2 class="heading-2 mt-2">Light that <span class="text-gold">responds to you</span></h2>
              <p class="body max-w-xl mt-4">SYSlight goes beyond fixtures. Through app control, voice, and smart switches, we help you build spaces that adjust to the moment — movie night, morning routine, or an empty home that looks lived-in. Simple to control, easy to live with.</p>
              <a href="${ROUTES.smartLights}" class="link-arrow self-start mt-4">Explore smart lights ${icon('ArrowRight', 'h-4 w-4')}</a>`)}
          </div>
          <div class="md:col-span-5">${reveal(responsiveLightOrb())}</div>
        </div>
      </section>

      <!-- Block 8 — Why Choose -->
      <section class="container-page section grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        ${WHY_CHOOSE.map((card, idx) =>
          reveal(
            `<div class="group card relative overflow-hidden p-7 h-full flex flex-col min-h-[248px] transition-colors duration-700 ease-luxury hover:border-gold/40">
              <div class="absolute -right-6 -bottom-8 w-36 h-36 rounded-full bg-gold/5 blur-2xl opacity-0 pointer-events-none transition-opacity duration-700 ease-luxury group-hover:opacity-100"></div>
              ${icon(card.icon, 'absolute -bottom-4 -right-3 w-32 h-32 text-gold/[0.11] pointer-events-none select-none transition-[color,transform] duration-700 ease-luxury group-hover:text-gold/[0.18] group-hover:scale-[1.04]', { strokeWidth: 0.85 })}

              <div class="relative z-10 flex items-center justify-between mb-8">
                <span class="eyebrow">${esc(card.index)}</span>
                <span class="flex h-9 w-9 items-center justify-center rounded-sm bg-accent-soft text-gold transition-colors duration-500 ease-luxury group-hover:bg-gold group-hover:text-on-accent">
                  ${icon(card.icon, 'w-4 h-4', { strokeWidth: 1.5 })}
                </span>
              </div>

              <h3 class="heading-3 relative z-10 mb-3">${esc(card.title)}</h3>
              <p class="body relative z-10">${esc(card.body)}</p>
            </div>`,
            { delay: 0.1 * (idx + 1) },
          ),
        ).join('')}
      </section>

      <!-- Block 9 — Testimonials -->
      <section class="section bg-void-dark border-y border-border">
        <div class="container-page">${testimonialsCarousel(TESTIMONIALS)}</div>
      </section>

      <!-- Block 10 — Closing CTA -->
      <section class="section text-center">
        <div class="max-w-4xl mx-auto flex flex-col items-center">
          ${reveal(`
            <span class="eyebrow mb-3">Next Step</span>
            <h2 class="heading-2">Let's light your <span class="text-gold">next project</span></h2>
            <p class="body max-w-lg mx-auto mt-6">Share your layout, your vision, or just a question. Whether you're specifying for a home, an office, or a showroom, our team is ready to help.</p>
            <div class="flex flex-col sm:flex-row gap-4 mt-10 justify-center">
              ${button({ variant: 'primary', size: 'lg', href: `${ROUTES.contact}?topic=visit`, children: 'Book an experience centre visit' })}
              ${button({ variant: 'secondary', size: 'lg', href: quoteHref(), children: 'Send us your project' })}
            </div>`)}
        </div>
      </section>
    </div>`;
}
