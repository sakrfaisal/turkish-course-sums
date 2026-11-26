import assert from 'node:assert/strict';
import { readContent } from './content.mjs';

const { lessons, grammar, vocabulary, manifest } = await readContent();
const published = lessons.filter((item) => item.data.status === 'published');
const byLesson = new Map(published.map((item) => [item.id, item]));
const byRule = new Map(grammar.map((item) => [item.id, item]));
const byWord = new Map(vocabulary.map((item) => [item.id, item]));
const unique = (values, label) => assert.equal(new Set(values).size, values.length, 'Duplicate ' + label);
unique(lessons.map((item) => item.id), 'lesson id');
unique(lessons.map((item) => item.data.number), 'lesson number');
unique(grammar.map((item) => item.id), 'grammar id');
unique(vocabulary.map((item) => item.id), 'vocabulary id');
unique(vocabulary.map((item) => item.word.toLocaleLowerCase('tr')), 'headword');
assert.deepEqual(published.map((item) => item.data.number).sort((a, b) => a - b), manifest.publishedLessons);

function checkParts(example, label) {
  if (!example.parts?.length) return;
  const reconstructed = example.parts.map((part) => {
    assert.ok(!Object.hasOwn(part, 'suffix'), 'Use individually labeled suffixes: ' + label);
    if (part.suffixes === undefined) return part.stem;
    assert.ok(Array.isArray(part.suffixes) && part.suffixes.length, 'Missing suffixes: ' + label);
    for (const { text, meaning } of part.suffixes) {
      assert.ok(typeof text === 'string' && /^\p{L}+$/u.test(text), 'Invalid suffix text: ' + label);
      assert.ok(typeof meaning === 'string' && meaning.trim(), 'Missing suffix meaning: ' + label);
    }
    return part.stem + part.suffixes.map((suffix) => suffix.text).join('');
  }).join(' ');
  const normalize = (value) => value.replace(/[.!?]+$/u, '').normalize('NFC');
  assert.equal(normalize(reconstructed), normalize(example.text || example.answer), 'Broken sentence segmentation: ' + label);
}

for (const { id, data, body } of published) {
  assert.equal(id, String(data.number).padStart(2, '0'), 'Lesson id/number mismatch');
  assert.ok(manifest.lessons[id], 'Missing verified source for ' + id);
  assert.equal(data.audioUrl, manifest.lessons[id].audioUrl, 'Unverified audio URL for ' + id);
  assert.deepEqual(data.source.pages, manifest.lessons[id].pages, 'Incorrect PDF pages for ' + id);
  assert.ok(body.length > 400, 'Lesson missing its explanation: ' + id);
  assert.ok(data.summary.length >= 2 && data.exercises.length >= 2, 'Incomplete lesson: ' + id);
  unique(data.grammar, 'lesson grammar reference');
  unique(data.vocabulary, 'lesson vocabulary reference');
  if (data.kind === 'orientation') {
    assert.equal(data.number, 1);
    assert.deepEqual(data.grammar, []);
    assert.deepEqual(data.vocabulary, []);
    assert.deepEqual(data.examples, []);
  }
  for (const ruleId of data.grammar) {
    assert.ok(byRule.has(ruleId), 'Unknown grammar: ' + ruleId);
    assert.ok(byRule.get(ruleId).data.lessons.includes(id), 'Missing reverse grammar link: ' + ruleId);
    assert.ok(Math.min(...byRule.get(ruleId).data.lessons.map(Number)) <= data.number, 'Future grammar leaked into lesson ' + id);
  }
  for (const wordId of data.vocabulary) {
    assert.ok(byWord.has(wordId), 'Unknown word: ' + wordId);
    assert.ok(byWord.get(wordId).lessons.includes(id), 'Missing reverse vocabulary link: ' + wordId);
    assert.ok(Number(byWord.get(wordId).firstLesson) <= data.number, 'Future word leaked into lesson ' + id);
  }
  data.examples.forEach((example) => checkParts(example, id));
  for (const exercise of data.exercises) {
    assert.ok(['course', 'added'].includes(exercise.origin), 'Exercise origin missing');
    assert.ok(exercise.reason?.length > 15, 'Exercise explanation missing');
    if (exercise.parts) checkParts(exercise, id);
  }
}

for (const { id, data } of grammar) {
  unique(data.lessons, 'grammar lesson reference');
  assert.ok(data.source.pages.length);
  for (const lesson of data.lessons) {
    assert.ok(byLesson.has(lesson), 'Grammar links to unpublished lesson: ' + id);
    assert.ok(byLesson.get(lesson).data.grammar.includes(id), 'Missing reverse lesson/grammar link');
  }
  data.examples.forEach((example) => checkParts(example, id));
}

for (const word of vocabulary) {
  unique(word.lessons, 'word lesson reference');
  assert.equal(word.firstLesson, [...word.lessons].sort()[0], 'Incorrect first lesson for ' + word.id);
  assert.ok(word.meaning && word.example && word.translation && word.source.pages.length);
  for (const id of word.lessons) {
    assert.ok(byLesson.has(id), 'Word links to unpublished lesson: ' + word.id);
    assert.ok(byLesson.get(id).data.vocabulary.includes(word.id), 'Missing reverse lesson/word link: ' + word.id);
  }
  for (const id of word.grammar) assert.ok(byRule.has(id), 'Unknown word/grammar link: ' + word.id);
}

console.log('Content validated: ' + published.length + ' lessons, ' + grammar.length + ' grammar notes, ' + vocabulary.length + ' vocabulary entries.');
