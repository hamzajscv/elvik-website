import type { APIRoute } from 'astro';

/**
 * robots.txt — generated at build time so it always points at the real
 * canonical domain defined in astro.config.mjs (`site` / SITE_URL).
 */
export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL('https://www.elvik.com/');
  const body = [
    '# ELVIK — official website',
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${new URL('sitemap.xml', base).href}`,
    '',
  ].join('\n');

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
