import { ROUTES } from '../lib/routes.js';
import { esc, icon, registerComponent, reveal } from '../ui.js';

// Copy is drawn from claims already made elsewhere on the site.
// Review with the SYSlight team before launch.
export const GENERAL_FAQ = [
  {
    question: 'Can I buy SYSlight fixtures for my home?',
    answer:
      'Yes. Send us your room list or a few photos through the quote form or WhatsApp and our team will suggest fixtures, colour temperatures and quantities, then share a quote.',
  },
  {
    question: 'Do you work with architects, designers and contractors?',
    answer:
      'Most of our work is specified by architects and interior designers. We help with fixture selection, lighting layouts and project pricing — see the For Professionals page for details.',
  },
  {
    question: 'Can I get photometric (IES) files and Dialux support?',
    answer:
      'Yes. Our design desk shares photometric data, drawings and Dialux calculations on request for specified products. Ask through the quote form and mention the product codes you are considering.',
  },
  {
    question: 'Which dimming and control systems are supported?',
    answer:
      'Depending on the driver, fixtures can be configured for phase-cut, 0/1–10V, DALI and Casambi Bluetooth control. Confirm your control system with us during pre-wiring so the correct drivers are supplied.',
  },
  {
    question: 'What does CRI 92+ mean for my space?',
    answer:
      'Colour Rendering Index measures how faithfully light shows true colours. At CRI 92 and above, fabrics, timber, stone and skin tones look natural rather than flat or washed out.',
  },
  {
    question: 'Can I see the fixtures before ordering?',
    answer:
      'Yes — visit our factory and experience centre in Mumbai to see fixtures and smart controls working. Contact us to book a visit.',
  },
];

/** Accordion FAQ section. */
export function productFAQ({ items = GENERAL_FAQ, title = 'Frequently asked questions', eyebrow = 'Support' } = {}) {
  const rows = items
    .map((item, index) => {
      const isOpen = index === 0;
      return `
      <div class="border-b border-border" data-faq-item>
        <button type="button" data-faq-toggle
          class="flex w-full items-center justify-between gap-6 py-5 text-left"
          aria-expanded="${isOpen}" aria-controls="faq-panel-${index}">
          <span class="text-base font-medium text-cream">${esc(item.question)}</span>
          ${icon('Plus', `h-5 w-5 shrink-0 text-text-dim transition-transform duration-300 ${isOpen ? 'rotate-45 text-gold' : ''}`)}
        </button>
        <div id="faq-panel-${index}" data-faq-panel
          class="grid transition-all duration-300 ease-out-expo ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}">
          <div class="overflow-hidden"><p class="body pb-6 pr-10">${esc(item.answer)}</p></div>
        </div>
      </div>`;
    })
    .join('');

  return `
    <section class="section border-t border-border" data-component="faq">
      <div class="container-page">
        ${reveal(
          `<div class="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
            <div class="flex flex-col gap-3 lg:col-span-4">
              <span class="eyebrow">${esc(eyebrow)}</span>
              <h2 class="heading-2">${esc(title)}</h2>
              <p class="body max-w-sm">
                Can't find what you need?
                <a href="${ROUTES.contact}" class="font-semibold text-gold hover:underline">Talk to our team</a>.
              </p>
            </div>
            <div class="flex flex-col border-t border-border lg:col-span-8">${rows}</div>
          </div>`,
        )}
      </div>
    </section>`;
}

const OPEN_PANEL = ['grid-rows-[1fr]', 'opacity-100'];
const CLOSED_PANEL = ['grid-rows-[0fr]', 'opacity-0'];

registerComponent('faq', (root) => {
  const items = [...root.querySelectorAll('[data-faq-item]')];

  const set = (item, open) => {
    const toggle = item.querySelector('[data-faq-toggle]');
    const panel = item.querySelector('[data-faq-panel]');
    const plus = toggle.querySelector('svg');
    toggle.setAttribute('aria-expanded', String(open));
    panel.classList.remove(...(open ? CLOSED_PANEL : OPEN_PANEL));
    panel.classList.add(...(open ? OPEN_PANEL : CLOSED_PANEL));
    plus.classList.toggle('rotate-45', open);
    plus.classList.toggle('text-gold', open);
  };

  const onClick = (e) => {
    const toggle = e.target.closest('[data-faq-toggle]');
    if (!toggle) return;
    const clicked = toggle.closest('[data-faq-item]');
    const wasOpen = toggle.getAttribute('aria-expanded') === 'true';
    items.forEach((item) => set(item, item === clicked && !wasOpen));
  };

  root.addEventListener('click', onClick);
  return () => root.removeEventListener('click', onClick);
});
