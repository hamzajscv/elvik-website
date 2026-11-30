/**
 * Post-build step for static hosting.
 * @astrojs/sitemap emits sitemap-index.xml + sitemap-0.xml. We also publish
 * the same URL set as /sitemap.xml, which is what most site owners and
 * Search Console expect, and what robots.txt points to.
 */
import { copyFile } from 'node:fs/promises';
import path from 'node:path';

const dist = path.resolve(process.cwd(), 'dist');
await copyFile(path.join(dist, 'sitemap-0.xml'), path.join(dist, 'sitemap.xml'));
console.log('[elvik] sitemap.xml created');
