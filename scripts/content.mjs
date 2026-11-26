import { readFile, readdir } from 'node:fs/promises';
import { parse } from 'yaml';

export async function readMarkdownCollection(name) {
  const directory = new URL('../src/content/' + name + '/', import.meta.url);
  const files = (await readdir(directory)).filter((name) => name.endsWith('.md')).sort();
  return Promise.all(files.map(async (file) => {
    const text = await readFile(new URL(file, directory), 'utf8');
    const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)([\s\S]*)$/);
    if (!match) throw new Error('Missing frontmatter: ' + name + '/' + file);
    return { id: file.slice(0, -3), data: parse(match[1], { uniqueKeys: true }), body: match[2] };
  }));
}

export async function readContent() {
  const [lessons, grammar, vocabulary, manifest] = await Promise.all([
    readMarkdownCollection('lessons'),
    readMarkdownCollection('grammar'),
    readFile(new URL('../src/content/vocabulary.json', import.meta.url), 'utf8').then(JSON.parse),
    readFile(new URL('../sources/course.json', import.meta.url), 'utf8').then(JSON.parse),
  ]);
  return { lessons, grammar, vocabulary, manifest };
}
