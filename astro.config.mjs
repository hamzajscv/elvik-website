// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

/**
 * ELVIK — official corporate website configuration.
 *
 * IMPORTANT: `site` is the canonical domain of the deployed website.
 * Set the SITE_URL environment variable to the real public URL before
 * deploying, e.g. in Cloudflare Pages → Settings → Environment variables:
 *
 *   SITE_URL=https://elvik-website.pages.dev npm run build
 *
 * The default is the standard free Cloudflare Pages address for a project
 * named "elvik-website". Replace it if Cloudflare assigns a different URL or
 * if a custom domain is connected later.
 */
const site = process.env.SITE_URL || 'https://elvik-website.pages.dev';

export default defineConfig({
  site,
  // Every route is emitted with a trailing slash so that URLs are identical
  // on any static host (Cloudflare Pages, Netlify, GitHub Pages, ...).
  trailingSlash: 'always',
  compressHTML: true,
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'ar'],
    routing: {
      // English lives at "/", Arabic at "/ar/".
      prefixDefaultLocale: false,
      redirectToDefaultLocale: false,
    },
  },
  build: {
    inlineStylesheets: 'auto',
  },
  integrations: [
    sitemap({
      i18n: {
        defaultLocale: 'en',
        locales: {
          en: 'en-US',
          ar: 'ar',
        },
      },
    }),
  ],
});
