import { buildWhatsAppUrl } from '../lib/whatsapp.js';
import { icon, whatsAppIcon, esc } from '../ui.js';

/** Floating "Chat on WhatsApp" pill (bottom-right). */
export function renderWhatsAppCTA() {
  const href = buildWhatsAppUrl('Hello SYSlight, I would like to inquire about your architectural lighting products.');
  return `
    <a href="${esc(href)}" target="_blank" rel="noopener noreferrer"
       class="fixed bottom-5 right-5 z-40 flex h-12 items-center gap-2 rounded-full bg-[#25D366] pl-4 pr-5 text-sm font-semibold text-white shadow-[0_8px_24px_-6px_rgba(37,211,102,0.55)] hover:bg-[#20bd5a] active:scale-95 transition-all duration-200"
       id="whatsapp-retention-pill">
      ${whatsAppIcon('w-5 h-5 shrink-0')}
      <span class="hidden sm:inline">Chat on WhatsApp</span>
      <span class="sm:hidden">Chat</span>
    </a>`;
}

const HIDDEN = 'opacity-0 translate-y-2 pointer-events-none';
const SHOWN = 'opacity-100 translate-y-0 pointer-events-auto';

/** Round "back to top" button that appears after 400px of scrolling. */
export function mountScrollToTop(root) {
  root.innerHTML = `
    <button type="button" aria-label="Scroll to top"
      class="fixed bottom-[88px] right-5 z-40 w-11 h-11 flex items-center justify-center rounded-full bg-surface text-cream border border-border-mid shadow-card hover:border-border-high hover:shadow-hover transition-all duration-300 cursor-pointer ${HIDDEN}">
      ${icon('ChevronUp', 'w-5 h-5', { strokeWidth: 2 })}
    </button>`;
  const btn = root.firstElementChild;
  let visible = false;

  const update = (y) => {
    const next = y > 400;
    if (next === visible) return;
    visible = next;
    HIDDEN.split(' ').forEach((c) => btn.classList.toggle(c, !visible));
    SHOWN.split(' ').forEach((c) => btn.classList.toggle(c, visible));
  };

  const lenis = window.__lenis;
  if (lenis) lenis.on('scroll', (instance) => update(instance.scroll));
  else window.addEventListener('scroll', () => update(window.scrollY), { passive: true });

  btn.addEventListener('click', () => {
    if (window.__lenis) window.__lenis.scrollTo(0, { duration: 1.2 });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}
