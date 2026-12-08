// Copies only the public website into dist/ for deployment (Netlify publishes
// dist/). Source photos in img/, scripts and docs are deliberately left out:
// img/ holds original client photos that must never be published.
//
// Usage: node scripts/package-site.mjs
import { cpSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');

rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST);

const pages = readdirSync(ROOT).filter((f) => f.endsWith('.html'));
for (const f of [...pages, 'robots.txt']) cpSync(join(ROOT, f), join(DIST, f));
for (const dir of ['css', 'js', 'assets']) cpSync(join(ROOT, dir), join(DIST, dir), { recursive: true });

console.log(`dist/: ${pages.length} pages, robots.txt, css/, js/, assets/`);
