// Generates the /buy/<item>/<placement> redirects in vercel.json from src/data/books.json.
// Every Amazon buy link on the site points at /buy/... so attribution tags live in ONE place.
// A placement whose tag is "PLACEHOLDER" (or empty) redirects to the clean Amazon URL.
// Usage: npm run gen:buy   (CI-safe: `node scripts/gen-buy-redirects.mjs --check` exits 1 if vercel.json is stale)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const books = JSON.parse(readFileSync(new URL('../src/data/books.json', import.meta.url), 'utf8'));
// Workbooks tab (W-CCO-746): WB4/WB5 and the Complete Set live in workbooks_tab.json / gumroad.json,
// which the registry sync never overwrites.
const tab = JSON.parse(readFileSync(new URL('../src/data/workbooks_tab.json', import.meta.url), 'utf8'));
const gumroad = JSON.parse(readFileSync(new URL('../src/data/gumroad.json', import.meta.url), 'utf8'));
const placements = Object.entries(books.attribution).filter(([k]) => !k.startsWith('_'));

const items = [];
// WB4/WB5 have no attribution ad group yet (CRO ruling 12-13, W-CRO-470): their /buy redirects go to the clean Amazon URL.
const untagged = new Set();
for (const [fmt, f] of Object.entries(books.tlc.formats)) items.push([`tlc-${fmt}`, f.asin]);
for (const wb of books.workbooks) if (wb.amazon_asin) items.push([`wb${wb.volume}`, wb.amazon_asin]);
for (const wb of tab.workbooks) {
  if (wb.amazon_asin && !books.workbooks.some((b) => b.volume === wb.volume)) { items.push([`wb${wb.volume}`, wb.amazon_asin]); untagged.add(`wb${wb.volume}`); }
}

const redirects = [];
// Non-Amazon: Bookshop.org by IngramSpark ISBN (no Amazon tag; placement kept in the path for attribution).
const bookshop = Object.entries(books.tlc.formats).filter(([, f]) => f.isbn).map(([fmt, f]) => [`tlc-${fmt}-bookshop`, f.isbn]);
for (const [key, asin] of items) {
  for (const [placement, tag] of placements) {
    const live = tag && !String(tag).startsWith('PLACEHOLDER') && !untagged.has(key);
    redirects.push({
      source: `/buy/${key}/${placement}`,
      destination: `https://www.amazon.com/dp/${asin}${live ? `?${tag}` : ''}`,
      permanent: false,
    });
  }
}

for (const [key, isbn] of bookshop) {
  for (const [placement] of placements) {
    redirects.push({ source: `/buy/${key}/${placement}`, destination: `https://bookshop.org/book/${isbn}`, permanent: false });
  }
}

// Non-Amazon: the Complete Set (Gumroad). Only the `workbooks` placement is used; no attribution tag applies.
redirects.push({ source: '/buy/complete-set/workbooks', destination: gumroad.bundle.url, permanent: false });

const path = new URL('../vercel.json', import.meta.url);
const current = existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : {};
const next = { ...current, redirects };
const out = JSON.stringify(next, null, 2) + '\n';
if (process.argv.includes('--check')) {
  if (!existsSync(path) || readFileSync(path, 'utf8') !== out) {
    console.error('vercel.json /buy redirects are stale — run `npm run gen:buy`.');
    process.exit(1);
  }
  console.log(`vercel.json up to date (${redirects.length} /buy redirects).`);
} else {
  writeFileSync(path, out);
  console.log(`wrote ${redirects.length} /buy redirects to vercel.json`);
}
