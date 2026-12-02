// Compiles css/input.css (Tailwind v4 entry) → css/styles.css.
// Usage:  node scripts/build-css.mjs   (or `npm run build:css`)
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import postcss from 'postcss';
import tailwindcss from '@tailwindcss/postcss';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const input = path.join(root, 'css/input.css');
const output = path.join(root, 'css/styles.css');

const source = await readFile(input, 'utf8');
const result = await postcss([tailwindcss({ optimize: process.argv.includes('--minify') })]).process(source, {
  from: input,
  to: output,
});
await writeFile(output, result.css);
console.log(`Wrote ${path.relative(root, output)} (${(result.css.length / 1024).toFixed(1)} KB)`);
