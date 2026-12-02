import { CONTACT } from '../lib/site.js';
import { buildWhatsAppUrl } from '../lib/whatsapp.js';
import { buttonClasses, esc, icon } from '../ui.js';
import { breadcrumbs } from '../components/breadcrumbs.js';

const TOPICS = [
  { id: 'quote', label: 'Request a quote' },
  { id: 'spec', label: 'Spec sheet / IES file' },
  { id: 'brochure', label: 'Brochure' },
  { id: 'visit', label: 'Visit experience centre' },
  { id: 'dealer', label: 'Become a dealer' },
  { id: 'general', label: 'Something else' },
];

const AUDIENCES = [
  'Homeowner',
  'Architect / interior designer',
  'Contractor / electrical consultant',
  'Dealer / distributor',
  'Other',
];

const parseTopic = (value) => TOPICS.find((t) => t.id === value)?.id ?? 'quote';

const TOPIC_ACTIVE = 'border-gold bg-accent-soft text-gold';
const TOPIC_IDLE = 'border-border-mid text-text-dim hover:border-border-high hover:text-cream';

export function render({ view }) {
  return `
    <div class="transition-page-enter" data-contact-root>
      ${breadcrumbs(view)}

      <section class="container-page pb-8 pt-4">
        <div class="max-w-2xl">
          <span class="eyebrow">Contact</span>
          <h1 class="heading-1 mt-3">Let's light your project</h1>
          <p class="lead mt-4">Quotes, spec sheets, site visits or a quick question — tell us what you need and our Mumbai team will get back to you, usually within one working day.</p>
        </div>
      </section>

      <section class="container-page grid grid-cols-1 items-start gap-8 pb-20 lg:grid-cols-12 lg:gap-12">
        <!-- Form -->
        <div class="card p-6 md:p-10 lg:col-span-8" id="contact-submission-panel" data-contact-panel></div>

        <!-- Contact details -->
        <aside class="flex flex-col gap-4 lg:col-span-4">
          <div class="card p-6">
            <h2 class="heading-3">Talk to us directly</h2>
            <ul class="mt-5 flex flex-col gap-5 text-sm">
              <li class="flex items-start gap-3">
                <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-accent-soft text-gold">${icon('Phone', 'h-4 w-4')}</span>
                <div>
                  <p class="text-text-ghost">Phone / WhatsApp</p>
                  <a href="${esc(CONTACT.phoneHref)}" class="font-medium text-cream hover:text-gold">${esc(CONTACT.phoneDisplay)}</a>
                </div>
              </li>
              <li class="flex items-start gap-3">
                <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-accent-soft text-gold">${icon('Mail', 'h-4 w-4')}</span>
                <div>
                  <p class="text-text-ghost">Email</p>
                  <a href="mailto:${esc(CONTACT.email)}" class="font-medium text-cream hover:text-gold">${esc(CONTACT.email)}</a>
                </div>
              </li>
              <li class="flex items-start gap-3">
                <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-accent-soft text-gold">${icon('MapPin', 'h-4 w-4')}</span>
                <div>
                  <p class="text-text-ghost">Factory and experience centre</p>
                  <p class="font-medium text-cream">${esc(CONTACT.address)}</p>
                </div>
              </li>
            </ul>
          </div>

          <div class="card bg-surface-alt border-transparent p-6">
            ${icon('Clock3', 'h-5 w-5 text-gold')}
            <h2 class="heading-3 mt-4">Visit the experience centre</h2>
            <p class="body mt-2">See fixtures, colour temperatures and smart controls working in real rooms. Book a visit so the right person is there to walk you through.</p>
            <button type="button" data-book-visit class="${buttonClasses('secondary', 'md')} mt-5">Book a visit</button>
          </div>
        </aside>
      </section>

      <section class="w-full overflow-hidden border-t border-border">
        <iframe
          title="SYSlight experience centre on Google Maps"
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3768.7812477660514!2d72.82943207580763!3d19.16105044929586!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3be7b716a4d6563f%3A0xcf32cb22acb35582!2sSYSlight%20by%20Systems%20Creator!5e0!3m2!1sen!2sin!4v1783199938675!5m2!1sen!2sin"
          width="100%" height="420" style="border:0" allowfullscreen loading="lazy" referrerpolicy="strict-origin-when-cross-origin"
          class="block h-[420px] w-full border-none dark:invert-[0.9] dark:hue-rotate-[190deg]"></iframe>
      </section>
    </div>`;
}

export function mount(root, { search }) {
  const panel = root.querySelector('[data-contact-panel]');
  const productParam = search.get('product') ?? '';

  const state = {
    topic: parseTopic(search.get('topic')),
    audience: search.get('topic') === 'dealer' ? 'Dealer / distributor' : '',
    name: '',
    email: '',
    phone: '',
    location: '',
    company: '',
    message: productParam ? `I'm interested in ${productParam}.\n\n` : '',
    errors: {},
    isSubmitted: false,
  };

  const isProfessional = () => state.audience !== '' && state.audience !== 'Homeowner';
  const topicLabel = () => TOPICS.find((t) => t.id === state.topic)?.label ?? 'Enquiry';

  const composed = () =>
    [
      `Topic: ${topicLabel()}`,
      state.audience ? `I am a: ${state.audience}` : null,
      `Name: ${state.name}`,
      state.company ? `Company: ${state.company}` : null,
      `Email: ${state.email}`,
      `Phone: ${state.phone}`,
      `Location: ${state.location}`,
      '',
      state.message.trim(),
    ]
      .filter((line) => line !== null)
      .join('\n');

  const mailtoHref = () =>
    `mailto:${CONTACT.email}?subject=${encodeURIComponent(`${topicLabel()} — ${state.name || 'Website enquiry'}`)}&body=${encodeURIComponent(composed())}`;

  const validate = () => {
    const errors = {};
    if (!state.name.trim()) errors.name = 'Enter your name';
    if (!state.email.trim() || !/\S+@\S+\.\S+/.test(state.email)) errors.email = 'Enter a valid email address';
    if (!state.phone.trim() || state.phone.replace(/\D/g, '').length < 10) errors.phone = 'Enter a valid phone number';
    if (!state.location.trim()) errors.location = 'Enter your city or project site';
    if (!state.message.trim()) errors.message = 'Tell us a little about what you need';
    state.errors = errors;
    return Object.keys(errors).length === 0;
  };

  const fieldError = (key) =>
    state.errors[key] ? `<span id="${key}-error" role="alert" class="text-[13px] text-danger">${esc(state.errors[key])}</span>` : '';

  const inputAttrs = (key) =>
    `aria-invalid="${Boolean(state.errors[key])}" ${state.errors[key] ? `aria-describedby="${key}-error"` : ''} class="field ${state.errors[key] ? '!border-danger' : ''}"`;

  const locationField = (extra) => `
    <div class="flex flex-col gap-1.5 ${extra}">
      <label for="location-input" class="field-label">City or project site</label>
      <input id="location-input" data-field="location" type="text" value="${esc(state.location)}" placeholder="Mumbai" ${inputAttrs('location')}>
      ${fieldError('location')}
    </div>`;

  const successMarkup = () => `
    <div class="flex flex-col items-center gap-4 py-12 text-center">
      ${icon('CheckCircle2', 'h-14 w-14 text-success')}
      <h2 class="heading-2">Almost done</h2>
      <p class="body max-w-md">Your email app should have opened with your enquiry ready to send to ${esc(CONTACT.email)}. If it didn't, send it on WhatsApp instead.</p>
      <div class="mt-4 flex flex-wrap justify-center gap-3">
        <a href="${esc(buildWhatsAppUrl(composed()))}" target="_blank" rel="noopener noreferrer" class="${buttonClasses('primary')}">Send on WhatsApp</a>
        <a href="${esc(mailtoHref())}" class="${buttonClasses('secondary')}">Open email again</a>
        <button type="button" data-edit class="${buttonClasses('ghost')}">Edit enquiry</button>
      </div>
    </div>`;

  const formMarkup = () => {
    const pro = isProfessional();
    return `
    <form data-contact-form novalidate class="flex flex-col gap-8">
      <fieldset>
        <legend class="field-label mb-3">What can we help with?</legend>
        <div class="flex flex-wrap gap-2">
          ${TOPICS.map(
            (t) => `<button type="button" data-topic="${t.id}" aria-pressed="${state.topic === t.id}"
              class="h-9 rounded-full border px-4 text-sm font-medium transition-colors ${state.topic === t.id ? TOPIC_ACTIVE : TOPIC_IDLE}">${esc(t.label)}</button>`,
          ).join('')}
        </div>
      </fieldset>

      <div class="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div class="flex flex-col gap-1.5 md:col-span-2">
          <label for="audience-input" class="field-label">I am a</label>
          <select id="audience-input" data-field="audience" class="field">
            <option value="">Select one (optional)</option>
            ${AUDIENCES.map((a) => `<option value="${esc(a)}" ${state.audience === a ? 'selected' : ''}>${esc(a)}</option>`).join('')}
          </select>
        </div>

        <div class="flex flex-col gap-1.5">
          <label for="name-input" class="field-label">Name</label>
          <input id="name-input" data-field="name" type="text" autocomplete="name" value="${esc(state.name)}" placeholder="Your full name" ${inputAttrs('name')}>
          ${fieldError('name')}
        </div>

        ${
          pro
            ? `<div class="flex flex-col gap-1.5">
                 <label for="company-input" class="field-label">Company <span class="font-normal text-text-ghost">(optional)</span></label>
                 <input id="company-input" data-field="company" type="text" autocomplete="organization" value="${esc(state.company)}" placeholder="Studio or firm name" class="field">
               </div>`
            : locationField('')
        }

        <div class="flex flex-col gap-1.5">
          <label for="email-input" class="field-label">Email</label>
          <input id="email-input" data-field="email" type="email" autocomplete="email" value="${esc(state.email)}" placeholder="name@example.com" ${inputAttrs('email')}>
          ${fieldError('email')}
        </div>

        <div class="flex flex-col gap-1.5">
          <label for="phone-input" class="field-label">Phone / WhatsApp</label>
          <input id="phone-input" data-field="phone" type="tel" autocomplete="tel" value="${esc(state.phone)}" placeholder="+91 98765 43210" ${inputAttrs('phone')}>
          ${fieldError('phone')}
        </div>

        ${pro ? locationField('md:col-span-2') : ''}

        <div class="flex flex-col gap-1.5 md:col-span-2">
          <label for="message-input" class="field-label">Message</label>
          <textarea id="message-input" data-field="message" rows="5"
            placeholder="${esc(
              pro
                ? 'Project type, fixture codes and quantities, control system (DALI / phase-cut), timeline…'
                : 'Which rooms are you lighting? Any fixtures you liked on the site?',
            )}" ${inputAttrs('message')}>${esc(state.message)}</textarea>
          ${fieldError('message')}
        </div>
      </div>

      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p class="text-[13px] text-text-ghost">Sends from your email app to ${esc(CONTACT.email)}.</p>
        <button type="submit" class="${buttonClasses('primary', 'lg')}">${icon('Send', 'h-4 w-4')} Send enquiry</button>
      </div>
    </form>`;
  };

  const renderPanel = (focusId) => {
    panel.innerHTML = state.isSubmitted ? successMarkup() : formMarkup();
    if (focusId) {
      const el = panel.querySelector(`#${focusId}`);
      el?.focus();
      if (el && 'setSelectionRange' in el && el.type !== 'email') {
        try {
          el.setSelectionRange(el.value.length, el.value.length);
        } catch {
          /* unsupported input type */
        }
      }
    }
  };

  const clearError = (key, input) => {
    if (!state.errors[key]) return;
    delete state.errors[key];
    input.setAttribute('aria-invalid', 'false');
    input.removeAttribute('aria-describedby');
    input.classList.remove('!border-danger');
    input.parentElement.querySelector(`#${key}-error`)?.remove();
  };

  panel.addEventListener('input', (e) => {
    const key = e.target.dataset?.field;
    if (!key || key === 'audience') return;
    state[key] = e.target.value;
    clearError(key, e.target);
  });

  panel.addEventListener('change', (e) => {
    if (e.target.dataset?.field === 'audience') {
      const before = isProfessional();
      state.audience = e.target.value;
      if (before !== isProfessional()) renderPanel('audience-input'); // field layout changes
    }
  });

  panel.addEventListener('click', (e) => {
    const topic = e.target.closest('[data-topic]');
    if (topic) {
      state.topic = topic.dataset.topic;
      panel.querySelectorAll('[data-topic]').forEach((btn) => {
        const active = btn.dataset.topic === state.topic;
        btn.setAttribute('aria-pressed', String(active));
        TOPIC_ACTIVE.split(' ').forEach((c) => btn.classList.toggle(c, active));
        TOPIC_IDLE.split(' ').forEach((c) => btn.classList.toggle(c, !active));
      });
      return;
    }
    if (e.target.closest('[data-edit]')) {
      state.isSubmitted = false;
      renderPanel();
    }
  });

  panel.addEventListener('submit', (e) => {
    if (!e.target.matches('[data-contact-form]')) return;
    e.preventDefault();
    if (!validate()) {
      renderPanel();
      return;
    }
    // No form backend yet: hand the composed enquiry to the visitor's email app.
    window.location.href = mailtoHref();
    state.isSubmitted = true;
    renderPanel();
  });

  const onBookVisit = () => {
    state.topic = 'visit';
    renderPanel();
    document.getElementById('contact-submission-panel')?.scrollIntoView({ behavior: 'smooth' });
  };
  const bookBtn = root.querySelector('[data-book-visit]');
  bookBtn.addEventListener('click', onBookVisit);

  renderPanel();
}
