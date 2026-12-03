# SYSlight — vanilla HTML / CSS / JS (cPanel-ready)

The same website as the Next.js app one folder up, rewritten with no framework:
plain HTML, CSS and ES-module JavaScript. **It is 100% static files — no Node,
no server process.** Upload and it runs on any Apache host.

## Deploy to cPanel

1. In cPanel → **File Manager**, open `public_html` (the domain's document root).
2. Upload the **contents** of this `vanilla/` folder into it (zip → upload → Extract is
   fastest; the `media/` folder is ~1.4 GB). `.htaccess` is a hidden file — make sure
   *Show Hidden Files* is on, or it will be skipped.
3. Open your domain. Done. Reloading `/products/surface` etc. works because `.htaccess`
   routes page URLs to `index.html`.

You can leave these out of the upload — they are only for development and the
`.htaccess` already hides them from the web:
`scripts/`, `package.json`, `README.md`, `css/input.css`.

Requirements: Apache with `mod_rewrite` (default on cPanel). Everything optional
(`mod_deflate`, `mod_expires`, `mod_headers`, `mod_mime`) is wrapped in `<IfModule>`
so a missing module can't cause a 500 error.

**Deploying to a sub-folder** (e.g. `example.com/sys/`)? URLs in the code are
root-absolute (`/css/…`, `/media/…`, `/products/…`). Use the domain root, or a
subdomain pointing at its own folder.

**Page URLs vs. folders:** images live under `media/` on purpose, so no folder is
ever named like a page (`/about-us`, `/projects`) and Apache can never serve a
directory instead of the page.

## Preview locally

Any static server with an index.html fallback works, e.g.

```bash
npx serve -s vanilla      # -s = single-page-app fallback
```

(Python's `http.server` has no fallback, so deep links 404 there.)

## What's in here

```
index.html            page shell: header, <main id="view-root">, footer
.htaccess             Apache config: SPA routing, MIME types, caching, hardening
css/
  input.css           design system source (tokens, .card, .chip, .heading-*, animations…)
  fonts.css           self-hosted Inter / Inter Tight / JetBrains Mono
  styles.css          compiled stylesheet — the only CSS the browser loads
fonts/  vendor/       woff2 files; gsap, lenis, three (copied from node_modules)
media/                every image / video the site uses (assets, images, about-us, projects…)
js/
  main.js             boot: smooth scroll, shell, router
  router.js           History-API router (render() / mount() per view)
  ui.js               button(), sectionHeader(), reveal(), progressiveImage(), component registry
  icons.js            Lucide icons used on the site, as inline SVG
  store.js            Kelvin-simulator store (replaces zustand)
  views/              the 11 pages — each exports render(ctx) and optional mount()
  components/         cards, navbar, footer, FAQ, carousels, 3D scenes, …
  data/  data.js      product catalogue, projects, team, timeline (typed → plain JS)
  lib/  utils/        routes, site constants, WhatsApp links, product helpers
scripts/              dev-only tooling (not needed on the server)
```

### How components work

Components are functions that return HTML strings. Anything interactive carries
`data-component="name"`; after a view is inserted, `mountComponents()` finds those
elements and runs the behaviour registered with `registerComponent()`. Behaviours
return a cleanup function, which the router calls before the next page.

## Maintenance (optional, needs Node on your own computer — never on the server)

```bash
npm install            # once: tailwindcss + postcss, build tooling only
npm run build:css      # after adding/changing utility classes or editing css/input.css
npm run sync:media     # copy any newly referenced images from ../public into media/
npm run generate:assets  # rebuild js/data/productAssetManifest.js from ../public/assets
```

`css/styles.css` is compiled from Tailwind utilities (the same class names the original
used). The browser never runs Tailwind — after changing classes, rebuild and re-upload
`css/styles.css`.

## Notes on parity

* Page markup was checked against the running Next.js app: the rendered DOM matches
  element-for-element on every page, apart from a few wrapper elements.
* The original `ScrollReveal` declared a slide direction that never took effect (the
  value was written to an invalid CSS property), so it only fades. `reveal()` does the same.
* Libraries are vendored in `vendor/` (GSAP, Lenis, three.js); no CDN dependencies besides the
  embedded Google Map and a few Unsplash photos the original already used.
* 18 image paths in the catalogue data point at files that don't exist in the original
  project either (`Antiglare/…`, `NanoLuminaDown/…`); they are never shown because the
  asset manifest takes priority.
# sys-vanilla

## Contact form → Odoo CRM

The Contact page posts to `api/odoo-enquiry.php`, which creates a CRM lead in Odoo
(JSON-2 API, Odoo 19+). The API key stays on the server and never reaches the browser.

Setup on cPanel (one time):

1. Upload the `api/` folder with the rest of the site (needs PHP 8.0+ with cURL — the cPanel default).
2. In `api/`, copy `odoo-config.sample.php` to `odoo-config.php` and paste your Odoo API key.
3. Keep `api/.htaccess` — it blocks web access to the config file.
4. Submit a test enquiry on `/contact` and check **CRM** in Odoo.

Errors are written to the PHP error log (cPanel → Errors / `error_log`). Page URLs are
routed to `index.html` by the SPA fallback — make sure it only applies to requests that
are not existing files (`RewriteCond %{REQUEST_FILENAME} !-f`) so `/api/*.php` is reached.

### reCAPTCHA v3 (invisible)

The contact form uses Google reCAPTCHA **v3**: no checkbox, visitors see nothing. On submit the
browser gets a token from Google and sends it to `api/odoo-enquiry.php`, which verifies it with
Google (`siteverify`) **before** anything reaches Odoo. Tokens that are expired, from another
site, for another action, or score below `min_score` (default 0.5) are rejected. If the
`recaptcha` block in `odoo-config.php` is incomplete the endpoint refuses all submissions.

Setup:

1. https://www.google.com/recaptcha/admin → create a site, type **reCAPTCHA v3**, add your live
   domain (and `localhost` for local tests).
2. Put the **site key** in `js/lib/site.js` and in `odoo-config.php` (`recaptcha.site_key`);
   put the **secret key** only in `odoo-config.php` (`recaptcha.secret_key`).
3. The `action` name (`contact_enquiry`) must match in both files.
4. Real visitors blocked? Lower `min_score` (0.3). Too much spam? Raise it (0.7).
   Rejections are logged as `[odoo-enquiry] recaptcha: ...` in the PHP error log.

Google's badge is hidden (it would cover the WhatsApp button); the required notice with
links to Google's Privacy Policy and Terms is shown under the form instead.

### Encryption of form data

* **In transit (browser → your server → Odoo / Google):** TLS (HTTPS). The PHP endpoint refuses
  enquiries sent over plain `http://` (except on localhost) and sends an HSTS header over HTTPS.
  Server → Odoo and server → Google calls are HTTPS only.
* **Make the whole site HTTPS** — add this at the very top of the site's root `.htaccess`
  (cPanel also has *Domains → Force HTTPS Redirect*), and enable AutoSSL / Let's Encrypt:

  ```apache
  RewriteEngine On
  RewriteCond %{HTTPS} !=on
  RewriteCond %{HTTP:X-Forwarded-Proto} !https [NC]
  RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
  ```
  Behind Cloudflare use SSL mode **Full (strict)**, never *Flexible* (that leaves the last hop unencrypted).
* **At rest:** the website stores nothing. Enquiries live only in Odoo (encrypted storage is Odoo's
  responsibility). The only file written is a rate-limit counter keyed by a salted hash of the
  visitor's IP; logs hold failure reasons, never name/email/phone/message.
