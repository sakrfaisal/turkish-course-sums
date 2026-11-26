import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

const part = z.strictObject({
  stem: z.string().min(1),
  suffixes: z.array(z.object({
    text: z.string().regex(/^\p{L}+$/u),
    meaning: z.string().trim().min(1),
  })).min(1).optional(),
  meaning: z.string().min(1),
});
export type SentencePart = z.infer<typeof part>;
const example = z.object({
  text: z.string().min(1),
  translation: z.string().min(1),
  parts: z.array(part).min(1),
});
const source = z.object({
  pages: z.array(z.number().int().positive()).min(1),
});
const lessons = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/lessons' }),
  schema: z.object({
    number: z.number().int().min(1).max(44),
    title: z.string().min(1),
    description: z.string().min(1),
    status: z.enum(['published', 'draft']).default('draft'),
    kind: z.enum(['orientation', 'lesson']),
    minutes: z.number().int().positive(),
    audioUrl: z.url(),
    source,
    summary: z.array(z.string().min(1)).min(2),
    grammar: z.array(z.string()),
    vocabulary: z.array(z.string()),
    examples: z.array(example),
    exercises: z.array(z.object({
      prompt: z.string().min(1),
      origin: z.enum(['course', 'added']),
      answer: z.string().min(1),
      translation: z.string().optional(),
      reason: z.string().min(1),
      parts: z.array(part).optional(),
    })),
  }),
});
const grammar = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/grammar' }),
  schema: z.object({
    title: z.string().min(1),
    topic: z.string().min(1),
    order: z.number().int().positive(),
    description: z.string().min(1),
    lessons: z.array(z.string()).min(1),
    source,
    examples: z.array(example).min(1),
  }),
});
const vocabulary = defineCollection({
  loader: file('./src/content/vocabulary.json'),
  schema: z.object({
    word: z.string().min(1),
    meaning: z.string().min(1),
    kind: z.enum(['صفة', 'اسم', 'ضمير', 'أداة', 'فعل']),
    lessons: z.array(z.string()).min(1),
    firstLesson: z.string(),
    forms: z.array(z.object({ text: z.string(), meaning: z.string() })),
    example: z.string(),
    translation: z.string(),
    note: z.string().optional(),
    grammar: z.array(z.string()),
    source,
  }),
});

export const collections = { lessons, grammar, vocabulary };
