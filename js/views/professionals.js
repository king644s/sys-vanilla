import { CATEGORIES, TESTIMONIALS } from '../data.js';
import { ROUTES } from '../lib/routes.js';
import { brochureHref, quoteHref } from '../lib/site.js';
import { button, esc, icon, reveal, sectionHeader } from '../ui.js';
import { breadcrumbs } from '../components/breadcrumbs.js';
import { categoryCard } from '../components/cards.js';
import { productFAQ } from '../components/faq.js';

const AUDIENCES = [
  { icon: 'DraftingCompass', title: 'Architects and interior designers', body: 'Fixtures chosen for beam, glare control and finish — with the data you need to specify with intent.' },
  { icon: 'Cable', title: 'Lighting and electrical consultants', body: 'Photometric files, driver options and control compatibility confirmed before the drawings are frozen.' },
  { icon: 'HardHat', title: 'Contractors and builders', body: 'Clear fixture schedules, project pricing and a single team accountable from order to installation.' },
  { icon: 'Store', title: 'Dealers and distributors', body: 'Partner with an Indian manufacturer with a focused, design-led architectural range.' },
];

const SERVICES = [
  { icon: 'FileText', title: 'Technical data', body: 'Spec sheets, IES photometric files, drawings and Dialux calculations on request.' },
  { icon: 'SlidersHorizontal', title: 'Customisation', body: 'Beam angles, colour temperatures, body finishes and drivers tailored to the project.' },
  { icon: 'Bluetooth', title: 'Controls', body: 'Phase-cut, 0/1–10V, DALI and Casambi Bluetooth configurations, programmed in-house.' },
  { icon: 'Headset', title: 'Project support', body: 'One design desk from first layout to handover — and after-sales support once you are live.' },
];

const STEPS = [
  { title: 'Share your project', body: 'Send drawings, a room list or fixture codes you are considering.' },
  { title: 'Get a fixture schedule', body: 'We recommend fixtures, optics and drivers, with photometrics where needed.' },
  { title: 'Receive your quote', body: 'Project pricing with quantities, options and lead times.' },
  { title: 'Install and support', body: 'Delivery coordination and after-sales support from the same team.' },
];

const PRO_FAQ = [
  {
    question: 'How do I get IES files or spec sheets?',
    answer: 'Use the “Request spec sheet and IES file” link on any product page, or list the product codes in the quote form. Our design desk will send the files for your project.',
  },
  {
    question: 'Can fixtures be customised for a project?',
    answer: 'Yes. Beam angles, colour temperatures, finishes and drivers can be tailored depending on the series and quantity. Share your requirement and we will confirm what is possible.',
  },
  {
    question: 'Which control systems are supported?',
    answer: 'Depending on the driver, fixtures can be supplied for phase-cut, 0/1–10V, DALI and Casambi Bluetooth control. Confirm your control system early so the right drivers are specified.',
  },
  {
    question: 'How do I become a SYSlight dealer?',
    answer: 'Send a dealer enquiry with your company name and city. Our team will get in touch to discuss the range and partnership terms.',
  },
];

export function render({ view }) {
  const architectQuote = TESTIMONIALS[0];

  return `
    <div class="transition-page-enter">
      ${breadcrumbs(view)}

      <!-- Hero -->
      <section class="container-page grid items-end gap-10 pb-16 pt-4 lg:grid-cols-12">
        <div class="lg:col-span-7">
          <span class="eyebrow">For professionals</span>
          <h1 class="display-1 mt-4">Built to be specified.</h1>
          <p class="lead mt-6 max-w-xl">Technical data, custom options and a design desk that works with your drawings — for architects, consultants, contractors and dealers.</p>
          <div class="mt-8 flex flex-wrap gap-3">
            ${button({ variant: 'primary', size: 'lg', href: quoteHref(), children: `Request project pricing ${icon('ArrowRight', 'h-4 w-4')}` })}
            ${button({ variant: 'secondary', size: 'lg', href: `${ROUTES.contact}?topic=dealer`, children: 'Become a dealer' })}
          </div>
        </div>
        <div class="lg:col-span-5">
          <div class="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border">
            ${[
              { v: '30+', l: 'Years of engineering' },
              { v: 'CRI 92+', l: 'Colour rendering' },
              { v: 'In-house', l: 'Drivers and fixtures' },
              { v: 'Mumbai', l: 'Design desk and factory' },
            ]
              .map((s) => `<div class="bg-surface p-5"><p class="stat-value">${esc(s.v)}</p><p class="stat-label mt-1">${esc(s.l)}</p></div>`)
              .join('')}
          </div>
        </div>
      </section>

      <!-- Who we work with -->
      <section class="section border-t border-border bg-void-dark">
        <div class="container-page">
          ${sectionHeader({ eyebrow: 'Who we work with', title: 'One range, four kinds of partner' })}
          <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            ${AUDIENCES.map((a, i) =>
              reveal(
                `<div class="card h-full p-6">
                  <span class="flex h-10 w-10 items-center justify-center rounded-sm bg-accent-soft text-gold">${icon(a.icon, 'h-5 w-5')}</span>
                  <h3 class="card-title mt-5">${esc(a.title)}</h3>
                  <p class="mt-2 text-sm leading-relaxed text-text-dim">${esc(a.body)}</p>
                </div>`,
                { delay: i * 0.06 },
              ),
            ).join('')}
          </div>
        </div>
      </section>

      <!-- Services -->
      <section class="section">
        <div class="container-page grid gap-12 lg:grid-cols-12">
          <div class="lg:col-span-4">
            <span class="eyebrow">What you get</span>
            <h2 class="heading-2 mt-3">Everything you need to specify</h2>
            <p class="lead mt-4">Because we make our drivers and fixtures under one roof, we can answer technical questions quickly and adapt products to the project.</p>
            <a href="${esc(brochureHref())}" class="link-arrow mt-6">${icon('Download', 'h-4 w-4')} Get the brochure</a>
          </div>
          <div class="grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:col-span-8">
            ${SERVICES.map(
              (s) => `
              <div class="bg-surface p-7">
                ${icon(s.icon, 'h-5 w-5 text-gold')}
                <h3 class="card-title mt-4">${esc(s.title)}</h3>
                <p class="mt-2 text-sm leading-relaxed text-text-dim">${esc(s.body)}</p>
              </div>`,
            ).join('')}
          </div>
        </div>
      </section>

      <!-- Process -->
      <section class="section border-t border-border">
        <div class="container-page">
          ${sectionHeader({ eyebrow: 'How it works', title: 'From drawings to handover' })}
          <ol class="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            ${STEPS.map(
              (step, i) => `
              <li class="relative border-t-2 border-border pt-6">
                <span class="absolute -top-0.5 left-0 h-0.5 w-12 bg-gold" aria-hidden="true"></span>
                <span class="font-mono text-sm text-gold">0${i + 1}</span>
                <h3 class="card-title mt-2">${esc(step.title)}</h3>
                <p class="mt-2 text-sm leading-relaxed text-text-dim">${esc(step.body)}</p>
              </li>`,
            ).join('')}
          </ol>
        </div>
      </section>

      <!-- Testimonial -->
      ${
        architectQuote
          ? `<section class="container-page">
              <div class="rounded-xl bg-[#111114] p-8 text-white md:p-14">
                ${icon('Quote', 'h-8 w-8 text-[#A7A4F2]')}
                <blockquote class="mt-6 max-w-3xl font-display text-2xl font-medium leading-snug tracking-tight md:text-3xl">“${esc(architectQuote.quote)}”</blockquote>
                <p class="mt-6 text-sm text-white/60"><span class="font-semibold text-white">${esc(architectQuote.author)}</span> · ${esc(architectQuote.firm)}</p>
              </div>
            </section>`
          : ''
      }

      <!-- Range -->
      <section class="section">
        <div class="container-page">
          ${sectionHeader({
            eyebrow: 'The range',
            title: 'Start with a category',
            action: `<a href="${ROUTES.products}" class="link-arrow">Full catalogue ${icon('ArrowRight', 'h-4 w-4')}</a>`,
          })}
          <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            ${CATEGORIES.slice(0, 3).map((category) => categoryCard(category)).join('')}
          </div>
        </div>
      </section>

      ${productFAQ({ items: PRO_FAQ, eyebrow: 'Trade questions' })}
    </div>`;
}
