import assert from 'node:assert/strict';
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve('dist');
async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  return (await Promise.all(entries.map((entry) => entry.isDirectory()
    ? walk(path.join(directory, entry.name))
    : [path.join(directory, entry.name)]))).flat();
}
const files = await walk(root);
const pages = files.filter((file) => file.endsWith('.html'));
assert.ok(pages.length >= 9, 'Expected generated content routes');
const html = new Map(await Promise.all(pages.map(async (file) => [file, await readFile(file, 'utf8')])));
const ids = new Map([...html].map(([file, text]) => [file, new Set([...text.matchAll(/\sid="([^"]+)"/gu)].map((match) => match[1]))]));
let linkCount = 0;
for (const [file, text] of html) {
  assert.match(text, /<html[^>]*lang="ar"[^>]*dir="rtl"/u, 'Missing Arabic/RTL: ' + file);
  assert.match(text, /<meta name="robots" content="noindex, nofollow"/u, 'Missing noindex: ' + file);
  const relative = path.relative(root, file).replaceAll(path.sep, '/');
  const route = relative.endsWith('index.html') ? relative.slice(0, -10) : relative;
  const base = new URL(route, 'https://build.invalid/');
  for (const match of text.matchAll(/\s(?:href|src)="([^"]+)"/gu)) {
    const href = match[1].replaceAll('&amp;', '&');
    if (!href || /^(https?:|mailto:|data:|tel:)/iu.test(href)) continue;
    const url = new URL(href, base);
    if (url.origin !== base.origin) continue;
    const pathname = decodeURIComponent(url.pathname);
    const target = path.join(root, pathname);
    let resolved = target;
    try {
      if ((await stat(target)).isDirectory()) resolved = path.join(target, 'index.html');
      await stat(resolved);
    } catch {
      throw new Error('Broken local link from ' + relative + ': ' + href);
    }
    if (url.hash && ids.has(resolved)) {
      assert.ok(ids.get(resolved).has(decodeURIComponent(url.hash.slice(1))), 'Missing anchor ' + href + ' from ' + relative);
    }
    linkCount++;
  }
}
assert.ok(files.includes(path.join(root, '404.html')));
assert.ok(files.includes(path.join(root, 'robots.txt')));
assert.ok(!(await readFile(path.join(root, 'robots.txt'), 'utf8')).includes('Disallow: /'), 'Do not block crawlers from reading noindex');
const vercel = JSON.parse(await readFile('vercel.json', 'utf8'));
assert.ok(vercel.headers.some((item) => item.source === '/(.*)' && item.headers.some((header) => header.key === 'X-Robots-Tag' && header.value.includes('noindex'))));
console.log('Build verified: ' + pages.length + ' Arabic pages, ' + linkCount + ' local links/assets, robots and Vercel noindex headers.');
