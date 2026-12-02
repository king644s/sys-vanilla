import { esc, progressiveImage, reveal } from '../ui.js';

const FEATURE_COPY = [
  {
    title: 'Warmth you can see',
    description: 'Gentle illumination that softens spaces and moods, creating an inviting calm in every corner.',
  },
  {
    title: 'Crafted with intention',
    description: 'Each form balances design and function — a quiet sculpture by day, a warm companion by night.',
  },
  {
    title: 'Made to last, made to glow',
    description: 'Built from enduring materials that age beautifully, radiating comfort for years to come.',
  },
];

const DEFAULT_FEATURE_ZOOM = 'scale-[1.6] hover:scale-[1.68]';

function thumbnailForFullSrc(fullSrc) {
  if (!fullSrc) return fullSrc;
  if (fullSrc.includes('-thumbnail')) return fullSrc;
  return fullSrc.replace(/\.png$/i, '-thumbnail.png');
}

/** Three-up "glow of thoughtful living" section on the product page. */
export function productFeatures({ images, productName, imageZoomClass = DEFAULT_FEATURE_ZOOM }) {
  const source = images.filter(Boolean);
  const fallback = source[0] || '';
  const featureImages = FEATURE_COPY.map((_, index) => source[index] || fallback);

  const cards = FEATURE_COPY.map((feature, index) => {
    const fullSrc = featureImages[index];
    return `
      <div class="flex flex-col gap-5">
        <div class="group relative aspect-[4/5] overflow-hidden rounded-[4px] border border-border/60 bg-surface-alt">
          <div class="product-image-halo" aria-hidden="true"></div>
          ${progressiveImage({
            thumbnailSrc: thumbnailForFullSrc(fullSrc),
            fullSrc,
            alt: `${productName} — ${feature.title}`,
            loading: 'lazy',
            className: `relative z-[1] w-full h-full object-contain object-center p-4 transition-transform duration-700 ease-out-expo ${imageZoomClass}`,
          })}
        </div>
        <div class="flex flex-col gap-2.5">
          <h3 class="card-title">${esc(feature.title)}</h3>
          <p class="body">${esc(feature.description)}</p>
        </div>
      </div>`;
  }).join('');

  return `
    <section class="container-page py-16 md:py-20 border-t border-border/40">
      ${reveal(`
        <div class="text-center max-w-2xl mx-auto mb-12 md:mb-16">
          <span class="eyebrow block mb-3">The glow of thoughtful living</span>
          <h2 class="heading-2">Lights designed to warm, <span class="text-gold">inspire and endure</span></h2>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">${cards}</div>`)}
    </section>`;
}
