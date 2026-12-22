// Checks the built index.html: the scripts and styles it loads need absolute addresses.
// Cloudflare copies the preload tags into a Link header, which ignores <base href>, so on
// /wishlist/add a relative "chunk-X.js" asks for /wishlist/chunk-X.js and logs an error.
// Usage: node scripts/check-build.mjs [index.html]
import { readFileSync } from 'node:fs';

const file = process.argv[2] ?? 'dist/videogames-library/browser/index.html';
const tags = readFileSync(file, 'utf8').match(/<(?:script|link)\b[^>]*>/g) ?? [];

const addresses = tags
  .filter((tag) => tag.startsWith('<script') || /rel="?(modulepreload|preload|stylesheet)\b/.test(tag))
  .map((tag) => /\s(?:src|href)="?([^"\s>]+)/.exec(tag)?.[1])
  .filter(Boolean);
const relative = addresses.filter((address) => !/^(\/|https?:)/.test(address));

if (!addresses.length || relative.length) {
  console.error(
    addresses.length
      ? `${file} loads these files from a relative address:\n  ${relative.join('\n  ')}`
      : `${file} loads no scripts or styles.`,
  );
  process.exit(1);
}
console.log(`${addresses.length} addresses in ${file} are absolute.`);
