import { readFile, readdir, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { isUtf8 } from 'node:buffer';
import { createHash } from 'node:crypto';

// An explicit source allowlist keeps caches, local progress, credentials, PDFs
// and QA artifacts out of the deployment.
const roots = ['src', 'public', 'scripts', 'sources', 'tests', 'docs'];
const files = ['package.json', 'package-lock.json', 'astro.config.mjs', 'tsconfig.json', 'vercel.json', 'README.md', 'AGENTS.md'];
async function walk(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const filename = path.join(directory, entry.name);
    if (entry.isSymbolicLink()) throw new Error('Deployment source must not contain symlinks: ' + filename);
    if (entry.isDirectory()) await walk(filename);
    else if (entry.isFile()) files.push(filename);
  }
}
for (const directory of roots) await walk(directory);
const sourceFiles = await Promise.all(files.sort().map(async (file) => {
  const data = await readFile(file);
  return { file: file.replaceAll(path.sep, '/'), data: isUtf8(data) ? data.toString('utf8') : data.toString('base64'), encoding: isUtf8(data) ? 'utf-8' : 'base64' };
}));
await mkdir('output', { recursive: true });
const source = JSON.stringify(sourceFiles);
await writeFile('output/vercel-files.json', source);
await writeFile('output/vercel-source-manifest.json', JSON.stringify({
  fileCount: sourceFiles.length,
  sha256: createHash('sha256').update(source).digest('hex'),
  files: sourceFiles.map(({ file }) => file),
}, null, 2));
console.log(JSON.stringify({ fileCount: sourceFiles.length, characters: source.length, bytes: Buffer.byteLength(source), output: 'output/vercel-files.json' }));
