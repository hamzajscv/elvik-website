/**
 * Production smoke test — run against `npm run preview` (or any deployed host).
 *   BASE_URL=http://localhost:4321 node scripts/verify-production.mjs
 * Verifies routes, internal links, assets, SEO metadata and mailto links.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';

const base = process.env.BASE_URL || 'http://localhost:4321';
const routes = [
  '/',
  '/about/',
  '/products/',
  '/support/',
  '/contact/',
  '/ar/',
  '/ar/about/',
  '/ar/products/',
  '/ar/support/',
  '/ar/contact/',
  '/ar/404/',
  '/404.html',
  '/robots.txt',
  '/sitemap.xml',
  '/sitemap-index.xml',
  '/favicon.svg',
  '/og-image.png',
];

const problems = [];
const checked = new Set();

async function get(url) {
  const res = await fetch(new URL(url, base));
  return { status: res.status, text: await res.text() };
}

const pages = {};
for (const route of routes) {
  const result = await get(route);
  pages[route] = result;
  if (result.status !== 200) problems.push(`${route} -> HTTP ${result.status}`);
  checked.add(route);
  console.log(`${result.status === 200 ? 'OK  ' : 'FAIL'} ${route}`);
}

// Check every internal asset and link referenced by the HTML pages.
const assets = new Set();
for (const [route, page] of Object.entries(pages)) {
  if (!route.endsWith('.xml') && !route.endsWith('.txt')) {
    for (const m of page.text.matchAll(/(?:src|href)="(\/_astro\/[^"]+)"/g)) assets.add(m[1]);
  }
}
for (const asset of assets) {
  const res = await fetch(new URL(asset, base));
  if (res.status !== 200) problems.push(`${asset} -> HTTP ${res.status}`);
  checked.add(asset);
}
console.log(`Checked ${assets.size} generated assets`);

// All local page links (ignore mailto:, #, external URLs).
const localLinks = new Set();
for (const page of Object.values(pages)) {
  for (const m of page.text.matchAll(/href="(\/[^"?#]*)"/g)) {
    const href = m[1];
    if (href.startsWith('/_astro/')) continue;
    localLinks.add(href.endsWith('/') ? href : `${href}/`);
  }
}
for (const link of localLinks) {
  const normalized = link === '/robots.txt/' ? '/robots.txt' : link;
  if (checked.has(normalized) || normalized.includes('.')) continue;
  const res = await fetch(new URL(normalized, base));
  if (res.status !== 200) problems.push(`link ${link} -> HTTP ${res.status}`);
}
console.log(`Checked ${localLinks.size} internal links`);

// Contact details.
const emails = ['bulestrb@gmail.com', 'hamzaa99920@gmail.com'];
for (const route of ['/contact/', '/ar/contact/', '/support/', '/ar/support/', '/', '/ar/']) {
  for (const email of emails) {
    if (!pages[route].text.includes(`mailto:${email}`)) {
      problems.push(`${route} is missing mailto:${email}`);
    }
  }
}
console.log('Checked official mailto links on 6 pages');

// SEO essentials.
for (const route of ['/', '/ar/', '/contact/', '/ar/contact/']) {
  const html = pages[route].text;
  for (const tag of ['rel="canonical"', 'og:title', 'og:description', 'og:image', 'hreflang="ar"', 'hreflang="en"']) {
    if (!html.includes(tag)) problems.push(`${route} is missing ${tag}`);
  }
}
const canonical = pages['/'].text.match(/rel="canonical" href="([^"]+)"/)?.[1] ?? '';
if (!canonical.includes('pages.dev') && !canonical.includes('elvik')) {
  problems.push(`Unexpected canonical URL: ${canonical}`);
}
const robots = pages['/robots.txt'].text;
if (!robots.includes('Sitemap:') || !robots.includes('/sitemap.xml')) {
  problems.push('robots.txt does not advertise sitemap.xml');
}
const sitemap = pages['/sitemap.xml'].text;
if (!sitemap.includes('<urlset') || !sitemap.includes('/ar/')) {
  problems.push('sitemap.xml is incomplete');
}
console.log(`Canonical: ${canonical}`);
console.log('Checked SEO metadata, robots.txt and sitemap.xml');

// Offline check of the generated files for accidental secrets.
const tracked = ['package.json', 'astro.config.mjs', 'src/config/contact.ts'];
for (const file of tracked) {
  const text = readFileSync(path.resolve(process.cwd(), file), 'utf8');
  if (/sk_live|CF_API_TOKEN|GITHUB_TOKEN|api[_-]?key\s*=\s*['"][^'"]+/i.test(text)) {
    problems.push(`Possible credential in ${file}`);
  }
}
console.log('Checked tracked config files for secrets');

if (problems.length) {
  console.error('\nPROBLEMS:\n- ' + problems.join('\n- '));
  process.exitCode = 1;
} else {
  console.log('\nALL CHECKS PASSED');
}
