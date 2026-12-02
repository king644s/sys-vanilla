import { FOUNDERS, PARTNERS, TEAM_COPY, TEAM_PHOTO } from '../data/team.js';
import { esc, reveal } from '../ui.js';

const IMAGE_ZOOM = 'transition-transform duration-700 ease-luxury motion-reduce:transition-none group-hover:scale-[1.03]';

/** Founder: tall portrait, name set over the photo (same overlay as the heritage card). */
function founderCard(member) {
  return `
    <article class="group card relative aspect-[4/5] overflow-hidden">
      <img src="${esc(member.image)}" alt="${esc(`${member.name}, ${member.role} at SYSlight`)}" width="1080" height="1350" loading="lazy"
           class="absolute inset-0 h-full w-full object-cover object-top ${IMAGE_ZOOM}">
      <div class="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent"></div>
      <div class="absolute inset-x-0 bottom-0 p-6">
        <span class="eyebrow text-white/80">${esc(member.role)}</span>
        <h3 class="heading-3 mt-1 text-2xl text-white">${esc(member.name)}</h3>
      </div>
    </article>`;
}

/** Partner: compact horizontal card — portrait left, name and role right. */
function partnerCard(member) {
  return `
    <article class="group card flex overflow-hidden lg:h-full">
      <div class="relative aspect-[4/5] w-2/5 shrink-0 overflow-hidden bg-surface-alt lg:aspect-auto">
        <img src="${esc(member.image)}" alt="${esc(`${member.name}, ${member.role} at SYSlight`)}" width="1080" height="1350" loading="lazy"
             class="absolute inset-0 h-full w-full object-cover object-top ${IMAGE_ZOOM}">
      </div>
      <div class="flex flex-1 flex-col justify-center p-5">
        <span class="eyebrow">${esc(member.role)}</span>
        <h3 class="heading-3 mt-1.5">${esc(member.name)}</h3>
      </div>
    </article>`;
}

/**
 * Team section, ordered by weight. On desktop one 12-column row holds the two
 * founders (4 cols each) and a partner column (4 cols, two stacked cards) at
 * the same height — no empty cells — followed by the full-width group photo.
 */
export function teamSection() {
  return `
    <section class="container-page section border-t border-border" id="about-team">
      <div class="mb-12 grid grid-cols-1 gap-6 md:mb-16 lg:grid-cols-12 lg:gap-12">
        ${reveal(
          `<span class="eyebrow">${esc(TEAM_COPY.eyebrow)}</span>
           <h2 class="heading-2 mt-2">${esc(TEAM_COPY.title)}</h2>`,
          { className: 'lg:col-span-5' },
        )}
        ${reveal(
          `<p class="lead">${esc(TEAM_COPY.lead)}</p>
           <p class="body">${esc(TEAM_COPY.body)}</p>`,
          { delay: 0.08, className: 'flex flex-col gap-4 lg:col-span-6 lg:col-start-7' },
        )}
      </div>

      <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-12">
        ${FOUNDERS.map((member, idx) => reveal(founderCard(member), { delay: idx * 0.08, className: 'lg:col-span-4' })).join('')}

        <div class="grid grid-cols-1 gap-5 sm:col-span-2 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1 lg:grid-rows-2">
          ${PARTNERS.map((member, idx) => reveal(partnerCard(member), { delay: 0.16 + idx * 0.08, className: 'lg:h-full' })).join('')}
        </div>
      </div>

      ${reveal(
        `<figure class="card relative overflow-hidden">
          <!-- 4:3 on mobile trims the black letterbox bars baked into the source image. -->
          <div class="aspect-[4/3] md:aspect-[16/9]">
            <img src="${esc(TEAM_PHOTO.src)}" alt="${esc(TEAM_PHOTO.alt)}" width="${TEAM_PHOTO.width}" height="${TEAM_PHOTO.height}" loading="lazy"
                 class="h-full w-full object-cover object-[50%_60%]">
          </div>
          <div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent"></div>
          <figcaption class="absolute inset-x-0 bottom-0 p-6 md:p-8">
            <span class="eyebrow text-white/80">${esc(TEAM_COPY.teamLabel)}</span>
            <p class="heading-3 mt-1 text-2xl text-white">${esc(TEAM_PHOTO.caption)}</p>
          </figcaption>
        </figure>`,
        { className: 'mt-5' },
      )}
    </section>`;
}
