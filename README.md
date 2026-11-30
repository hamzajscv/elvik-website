# ELVIK — Official Website

A static, bilingual (English / Arabic) website for ELVIK, a technology brand
developing its own products, built with Astro + TypeScript. Deep-black,
gold-accented design; no paid dependencies, no database, no tracking and no
third-party runtime scripts.

## Contents

- `src/pages/` — thin locale routes (`/`, `/about/`, `/products/`, `/support/`,
  `/contact/`, `/ar/…`, 404, `robots.txt.ts`).
- `src/components/pages/` — the five full page implementations + 404.
- `src/components/` — shared header, footer, cards, FAQ, form, language
  switcher, email links.
- `src/i18n/` — all user-facing English and Arabic copy in two typed dictionaries.
- `src/styles/global.css` — design system (tokens, typography, layout, motion).
- `src/scripts/site.ts` — progressive-enhancement runtime (menu, reveals, form).
- `src/config/` — official emails (`site.ts`) and the contact-form integration
  point (`contact.ts`).
- `public/` — favicon and Open Graph image.
- `scripts/` — OG image generator, sitemap post-build step, production checks.

## Requirements

Node.js 20+ (Node 24 LTS recommended) and npm.

## Local development

```bash
npm install
npm run dev          # http://localhost:4321
```

## Production build

```bash
npm run check        # TypeScript / Astro diagnostics (0 errors expected)
npm run build        # output: dist/  (also creates dist/sitemap.xml)
npm run preview      # serve dist/ locally at http://localhost:4321
```

Build output directory: **`dist`**. Build command for hosts: **`npm run build`**.

## Deploying to Cloudflare Pages (free plan)

### Dashboard / Git integration (recommended)

1. Push this repository to GitHub as a public repository named `elvik-website`.
2. Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** →
   **Connect to Git** → select `elvik-website`.
3. Build settings:
   - Production branch: `main`
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Node.js version: 22 or 24
4. Environment variable (_settings → Environment variables_):
   - `SITE_URL` = the final public HTTPS URL (for example
     `https://elvik-website.pages.dev`, or your custom domain once connected).
     This value is used for canonical URLs, Open Graph URLs, `robots.txt` and
     the sitemap. Rebuild/redeploy after changing it.
5. Deploy. Cloudflare provides HTTPS automatically.

### Wrangler CLI (alternative)

```bash
SITE_URL=https://elvik-website.pages.dev npx wrangler pages deploy dist --project-name elvik-website
```

`wrangler.toml` already declares the project name and `dist` output directory.
`npx wrangler login` (or a scoped API token) is required; no credentials are
stored in this repository.

## Official contact details

The owner-supplied addresses are centralised in `src/config/site.ts`:

- `bulestrb@gmail.com`
- `hamzaa99920@gmail.com`

They appear as functional `mailto:` links on the Contact page, the Support
page and in the footer, in both languages. Products are still in development,
so there is no dedicated support desk yet; general enquiries go to email.

The Support page includes an optional **Support ELVIK** button pointing to a
PayPal payment link (`https://www.paypal.com/ncp/payment/H63ZCS9B29DEA`) that
opens in a new tab. It is voluntary financial support for development — no
subscriptions, payment APIs or stored payment details.

The contact form is deliberately **not connected**. Its submit button is not a
submit control while no backend exists, and a visible notice states this.
To connect it, set `endpoint` in `src/config/contact.ts` to a real HTTPS
endpoint that accepts `POST` JSON `{ name, email, subject, message, locale }`
(a Cloudflare Pages Function, Formspree, Web3Forms, or your own API). The UI
then switches to real submission mode automatically. Never commit secrets:
keep API keys in Cloudflare environment variables / server-side code.

## Adding real products

Product lines are data arrays in `src/i18n/en.ts` and `src/i18n/ar.ts`
(`home.products.cards`, `products.lines.items`). Add or edit an entry with
`title`, `category`, `description`, `status` and `items`; `ProductCard.astro`
renders it automatically. Keep both languages in sync (the Arabic dictionary
is typed against the English one).

## SEO

- Per-page, per-language titles and descriptions; canonical + `hreflang`.
- Open Graph / Twitter metadata and a generated `og-image.png`.
- `WebSite` JSON-LD (no invented organization facts).
- `robots.txt` generated from the canonical domain; allows all crawlers.
- `sitemap.xml` (and `sitemap-index.xml`) generated at build time with all
  10 localized URLs and alternate-language links.
- No Google Search Console token is bundled. To verify ownership, add the
  provided TXT record or HTML file to the domain in Cloudflare / `public/`,
  then submit `https://<domain>/sitemap.xml` in Search Console.

## Verifying a deployment

```bash
BASE_URL=https://<your-deployed-url> node scripts/verify-production.mjs
```

Checks all routes, generated assets, internal links, mailto links, SEO tags,
`robots.txt`, `sitemap.xml`, canonical URL and accidental secrets.

## Motion and accessibility

Semantic landmarks and headings, keyboard-operable menu and FAQ, visible
focus states, skip link, ARIA labels, logical properties for RTL, and full
`prefers-reduced-motion` support. Animations are CSS-only and inexpensive.

## Design assets

No logo image was supplied with the project, so the wordmark is a temporary
text treatment in `Brand.astro`. Replace that component with the official logo
image when available — without redesigning it. The favicon and OG image were
generated from brand geometry; regenerate the OG image with
`node scripts/generate-og-image.mjs`.

## Status note

The website source, build, local verification and repository commit are
complete. Publishing to GitHub/Cloudflare requires authenticated accounts;
those credentials are not present in this environment and are intentionally
not fabricated or stored.
