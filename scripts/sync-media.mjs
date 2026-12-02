/**
 * Copies every image/video the site actually references from the original
 * project's public/ folder into ./media, so the vanilla folder is fully
 * self-contained and can be uploaded to cPanel as-is.
 *
 *   node scripts/sync-media.mjs
 *
 * Paths in the code look like  /media/assets/GN - LUXE/Alto/1.png
 * and are copied from           ../public/assets/GN - LUXE/Alto/1.png
 * Files that are referenced but do not exist in public/ are reported and skipped.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = path.join(ROOT, '..', 'public');
const TARGET = path.join(ROOT, 'media');

const refs = new Set();
const scan = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', 'media', 'fonts', 'vendor', 'scripts', 'css'].includes(entry.name)) continue;
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) scan(file);
    else if (/\.(js|html)$/.test(entry.name)) {
      const text = fs.readFileSync(file, 'utf8');
      for (const m of text.matchAll(/["'`]\/media\/([^"'`$]+?\.(?:png|jpe?g|webp|svg|mp4|gif))["'`]/g)) refs.add(m[1]);
    }
  }
};
scan(ROOT);

// Folders whose file names are built in code (template strings), so they cannot be
// found by scanning for literal paths.
const EXTRA_DIRS = ['assets/hanging-profile-lights'];
for (const dir of EXTRA_DIRS) {
  const abs = path.join(SOURCE, dir);
  if (!fs.existsSync(abs)) continue;
  for (const name of fs.readdirSync(abs)) refs.add(`${dir}/${name}`);
}

let copied = 0;
let bytes = 0;
const missing = [];
for (const rel of refs) {
  const from = path.join(SOURCE, rel);
  const to = path.join(TARGET, rel);
  if (!fs.existsSync(from)) {
    missing.push(rel);
    continue;
  }
  fs.mkdirSync(path.dirname(to), { recursive: true });
  if (!fs.existsSync(to) || fs.statSync(to).size !== fs.statSync(from).size) fs.copyFileSync(from, to);
  copied++;
  bytes += fs.statSync(to).size;
}

console.log(`Synced ${copied} files (${(bytes / 1e6).toFixed(0)} MB) into media/`);
if (missing.length) {
  console.log(`${missing.length} referenced files do not exist in public/ (also missing in the original app):`);
  missing.forEach((m) => console.log('  - ' + m));
}
