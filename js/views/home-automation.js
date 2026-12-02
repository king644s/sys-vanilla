import { ROUTES } from '../lib/routes.js';
import { quoteHref } from '../lib/site.js';
import { button, icon } from '../ui.js';
import {
  controlModesShowcase,
  ecosystemLuminousSpectrum,
  ecosystemPhotonMesh,
  homeAutomationHero,
  intelligentEcosystemShowcase,
  smartSolutionsShowcase,
} from '../components/ecosystem.js';

export function render() {
  return `
    <div class="transition-page-enter">
      ${homeAutomationHero()}
      ${intelligentEcosystemShowcase()}
      ${ecosystemPhotonMesh()}
      ${ecosystemLuminousSpectrum()}
      ${controlModesShowcase()}
      ${smartSolutionsShowcase()}

      <section class="section">
        <div class="container-page">
          <div class="card flex flex-col gap-6 bg-surface-alt border-transparent p-8 md:flex-row md:items-center md:justify-between md:p-12">
            <div class="max-w-xl">
              <span class="eyebrow">Get started</span>
              <h2 class="heading-2 mt-2">Plan your smart home with us</h2>
              <p class="body mt-2">We design, programme and support the whole system — lighting, climate, security and entertainment. Bring us in before wiring so everything works together.</p>
            </div>
            <div class="flex flex-wrap gap-3">
              ${button({ variant: 'primary', href: quoteHref('Home automation'), children: `Book a consultation ${icon('ArrowRight', 'h-4 w-4')}` })}
              ${button({ variant: 'secondary', href: ROUTES.smartLights, children: 'Explore smart lights' })}
            </div>
          </div>
        </div>
      </section>
    </div>`;
}
