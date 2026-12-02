import { ROUTES } from '../lib/routes.js';
import { CONTACT, PRODUCT_NAV, PROJECT_NAV, brochureHref, quoteHref } from '../lib/site.js';
import { icon } from '../icons.js';
import { buttonClasses, esc } from '../ui.js';
import { logo } from './logo.js';

const COMPANY_NAV = [
  { label: 'About us', href: ROUTES.about },
  { label: 'For professionals', href: ROUTES.professionals },
  { label: 'Smart Lights', href: ROUTES.smartLights },
  { label: 'Home Automation', href: ROUTES.homeAutomation },
  { label: 'Contact', href: ROUTES.contact },
];

function footerColumn(title, links) {
  return `
    <div class="flex flex-col gap-4">
      <h2 class="font-sans text-sm font-semibold text-cream">${esc(title)}</h2>
      <ul class="flex flex-col gap-2.5">
        ${links
          .map(
            (link) => `
          <li><a href="${esc(link.href)}" class="text-sm text-text-dim hover:text-cream transition-colors">${esc(link.label)}</a></li>`,
          )
          .join('')}
      </ul>
    </div>`;
}

export function renderFooter() {
  return `
    <!-- CTA band -->
    <div class="container-page">
      <div class="flex flex-col gap-6 border-b border-border py-12 md:flex-row md:items-center md:justify-between">
        <div class="max-w-xl">
          <h2 class="heading-3 text-2xl">Planning a project?</h2>
          <p class="body mt-2">Send us your drawings or a room list — we'll come back with a fixture schedule and quote.</p>
        </div>
        <div class="flex flex-wrap gap-3">
          <a href="${esc(quoteHref())}" class="${buttonClasses('primary', 'lg')}">Get a quote ${icon('ArrowRight', 'h-4 w-4')}</a>
          <a href="${esc(brochureHref())}" class="${buttonClasses('secondary', 'lg')}">${icon('Download', 'h-4 w-4')} Brochure</a>
        </div>
      </div>
    </div>

    <div class="container-page grid grid-cols-2 gap-10 py-14 md:grid-cols-4 lg:grid-cols-12">
      <div class="col-span-2 flex flex-col gap-5 md:col-span-4 lg:col-span-4">
        <a href="${ROUTES.home}" aria-label="SYSlight home">${logo({ size: 'lg', className: '!h-14' })}</a>
        <p class="text-sm leading-relaxed text-text-dim max-w-xs">Architectural LED lighting designed and manufactured in India by Systems Creator.</p>
        <ul class="flex flex-col gap-2.5 text-sm text-text-dim">
          <li class="flex items-start gap-2.5">${icon('MapPin', 'mt-0.5 h-4 w-4 shrink-0 text-text-ghost')}${esc(CONTACT.address)}</li>
          <li class="flex items-center gap-2.5">${icon('Phone', 'h-4 w-4 shrink-0 text-text-ghost')}<a href="${esc(CONTACT.phoneHref)}" class="hover:text-cream">${esc(CONTACT.phoneDisplay)}</a></li>
          <li class="flex items-center gap-2.5">${icon('Mail', 'h-4 w-4 shrink-0 text-text-ghost')}<a href="mailto:${esc(CONTACT.email)}" class="hover:text-cream">${esc(CONTACT.email)}</a></li>
        </ul>
      </div>

      <div class="lg:col-span-3">${footerColumn('Products', [{ label: 'All products', href: ROUTES.products }, ...PRODUCT_NAV])}</div>
      <div class="lg:col-span-2">${footerColumn('Projects', PROJECT_NAV)}</div>
      <div class="lg:col-span-3">${footerColumn('Company', COMPANY_NAV)}</div>
    </div>

    <div class="container-page">
      <div class="flex flex-col gap-2 border-t border-border py-6 text-[13px] text-text-ghost md:flex-row md:justify-between">
        <span>© ${new Date().getFullYear()} Systems Creator / SYSlight. All rights reserved.</span>
        <span>Designed and made in India</span>
      </div>
    </div>`;
}
