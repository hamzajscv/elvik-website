/**
 * Generates public/og-image.png (1200×630) — the social preview card.
 * Run once with:  node scripts/generate-og-image.mjs
 * It uses the `sharp` package that ships with Astro, so no extra dependency
 * is required. Re-run it if you change the brand colours or the tagline.
 */
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import sharp from 'sharp';

const width = 1200;
const height = 630;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#111111"/>
      <stop offset="1" stop-color="#0B0B0B"/>
    </linearGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#F2DFA0"/>
      <stop offset="0.5" stop-color="#D4AF37"/>
      <stop offset="1" stop-color="#9A7A24"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.82" cy="0.05" r="0.75">
      <stop offset="0" stop-color="#D4AF37" stop-opacity="0.35"/>
      <stop offset="1" stop-color="#D4AF37" stop-opacity="0"/>
    </radialGradient>
    <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
      <path d="M60 0H0V60" fill="none" stroke="#FFFFFF" stroke-opacity="0.05" stroke-width="1"/>
    </pattern>
    <mask id="fade">
      <rect width="${width}" height="${height}" fill="url(#grid)"/>
      <ellipse cx="600" cy="250" rx="700" ry="420" fill="#fff"/>
    </mask>
  </defs>

  <rect width="${width}" height="${height}" fill="url(#bg)"/>
  <rect width="${width}" height="${height}" fill="url(#grid)" mask="url(#fade)"/>
  <rect width="${width}" height="${height}" fill="url(#glow)"/>

  <!-- brand mark -->
  <g fill="url(#gold)">
    <rect x="96" y="120" width="14" height="72" rx="2"/>
    <rect x="118" y="120" width="52" height="14" rx="2"/>
    <rect x="118" y="149" width="38" height="14" rx="2"/>
    <rect x="118" y="178" width="52" height="14" rx="2"/>
  </g>

  <text x="200" y="186" fill="#FFFFFF" font-family="Segoe UI, Helvetica, Arial, sans-serif"
        font-size="76" font-weight="600" letter-spacing="26">ELVIK</text>

  <rect x="96" y="248" width="1008" height="1" fill="#D4AF37" fill-opacity="0.5"/>

  <text x="96" y="344" fill="#FFFFFF" font-family="Segoe UI, Helvetica, Arial, sans-serif"
        font-size="58" font-weight="600">Technology built for</text>
  <text x="96" y="414" fill="url(#gold)" font-family="Segoe UI, Helvetica, Arial, sans-serif"
        font-size="58" font-weight="600">what comes next.</text>

  <text x="96" y="500" fill="#FFFFFF" fill-opacity="0.62"
        font-family="Segoe UI, Helvetica, Arial, sans-serif" font-size="26">
    Android applications · Software · Game development ahead
  </text>

  <g fill="#D4AF37">
    <rect x="96" y="546" width="10" height="10" transform="rotate(45 101 551)"/>
    <rect x="130" y="546" width="10" height="10" transform="rotate(45 135 551)"/>
    <rect x="164" y="546" width="10" height="10" transform="rotate(45 169 551)"/>
  </g>
</svg>`;

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(here, '..', 'public', 'og-image.png');

await sharp(Buffer.from(svg)).png({ quality: 92, compressionLevel: 9 }).toFile(out);
console.log('written:', out);
