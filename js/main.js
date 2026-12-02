// Application entry point: smooth scrolling, the persistent shell
// (header, footer, floating buttons) and the router.

import { startRouter } from './router.js';
import { mountNavbar } from './components/navbar.js';
import { renderFooter } from './components/footer.js';
import { mountScrollToTop, renderWhatsAppCTA } from './components/floating.js';

// Components with behaviour register themselves on import.
import './components/faq.js';
import './components/testimonials.js';
import './components/product-gallery.js';
import './components/project-media.js';
import './components/experience-photo.js';
import './components/kelvin.js';
import './components/triple-compare.js';
import './components/ecosystem.js';
import './components/light-orb.js';
import './components/orbit-3d.js';
import './components/product-specs.js';
import './components/timeline.js';
import './components/sticky-sidebar.js';

// ── Smooth scroll (Lenis) ───────────────────────────────────────────
if (window.Lenis) {
  window.__lenis = new window.Lenis({
    autoRaf: true,
    lerp: 0.1,
    smoothWheel: true,
    anchors: true,
    stopInertiaOnNavigate: true,
    respectReducedMotion: true,
  });
}

// ── Shell ───────────────────────────────────────────────────────────
document.getElementById('site-footer').innerHTML = renderFooter();
document.getElementById('whatsapp-root').innerHTML = renderWhatsAppCTA();
mountScrollToTop(document.getElementById('scroll-top-root'));

const viewRoot = document.getElementById('view-root');
await startRouter(viewRoot);
mountNavbar();
