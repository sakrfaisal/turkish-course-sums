# Turkish Study Notebook · دفتر التركية

[![Live Demo](https://img.shields.io/badge/Live-turkish--course--sums.vercel.app-111111?style=flat-square)](https://turkish-course-sums.vercel.app/)
[![CI](https://github.com/sakrfaisal/turkish-course-sums/actions/workflows/ci.yml/badge.svg)](https://github.com/sakrfaisal/turkish-course-sums/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/sakrfaisal/turkish-course-sums?style=flat-square&color=2563eb)](https://github.com/sakrfaisal/turkish-course-sums/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-0d9488?style=flat-square)](LICENSE)

An Arabic-language review companion for [Language Transfer’s Introduction to Turkish](https://www.languagetransfer.org/turkish). It helps Arabic-speaking learners revisit a grammar point, remember a word form, or practice building a sentence after listening to a lesson.

**[Open the live demo](https://turkish-course-sums.vercel.app/)** · [Try a lesson](https://turkish-course-sums.vercel.app/lessons/02/) · [Browse the vocabulary](https://turkish-course-sums.vercel.app/vocabulary/)

![Desktop view of lesson 2 with the Arabic recap, Turkish examples, and lesson navigation](docs/screenshots/lesson-desktop.png)

## Features

- **Lesson-by-lesson review.** The notebook covers the first 35 tracks in their original order, with short Arabic recaps, expandable explanations, and links to the recordings.
- **Sentence breakdowns and practice.** Examples break Turkish words into stems and suffixes where useful. Exercises reveal the answer and an explanation on demand.
- **Cross-linked reference.** Browse 38 grammar notes and 127 vocabulary entries. Search in Arabic or Turkish, filter by lesson, and hide meanings to test your recall.
- **Progress stored on the device.** The browser remembers the last lesson you opened and the lessons you marked as reviewed. The site needs no account or database.
- **Arabic-first layout.** Turkish text reads left to right within Arabic pages. The site supports light, dark, and system themes on desktop and mobile.

<details>
<summary>Mobile vocabulary screenshot</summary>

![Mobile vocabulary view with Arabic and Turkish search and a meanings toggle](docs/screenshots/vocabulary-mobile.png)

</details>

## Run locally

Install Node.js **22.23.4 or later** and npm, then run these commands from the repository root.

```bash
npm ci
npm run dev
```

Open [localhost:4321](http://localhost:4321/). The project uses Astro and TypeScript, with Markdown and JSON for study material. Local setup requires no environment variables.

| Command | Purpose |
| --- | --- |
| `npm run validate` | Check source references, content links, and sentence breakdowns. |
| `npm test` | Test Turkish and Arabic search, progress storage, and theme preferences. |
| `npm run check` | Run Astro and TypeScript diagnostics. |
| `npm run build` | Generate the static site in `dist/` and validate its internal links. |
| `npm run preview` | Serve the production build locally. |

The live demo uses the included [Vercel configuration](vercel.json).

## Content and attribution

Lesson notes, grammar notes, and vocabulary live in [the content directory](src/content). [The source index](sources/course.json) records the original track links and transcript page references. The [authoring guide](docs/content-guide.md) explains how to add or correct an entry.

This independent notebook credits Language Transfer and course author Mihalis Eleftheriou. Listen to the original recordings first, then use the Arabic notes for review. Course examples and additional practice are labeled within the site. [Original course and recordings](https://www.languagetransfer.org/turkish) · [Volunteer transcript (PDF)](https://www.languagetransfer.org/s/TR-GB-Language-Transfer-Introductory-Turkish-Mihalis-Eleftheriou-TRANSCRIPT-02.pdf)

## Development

The [changelog](CHANGELOG.md) records the first repository release and earlier development milestones. The next planned milestones are to add more tracks in reviewed batches, verify their recording links, and extend the grammar and vocabulary cross-references as each batch is ready. Content review determines the schedule.

## License

The original application code and technical documentation are available under the [MIT License](LICENSE). The license scope excludes study content, Language Transfer materials, and third-party assets. Third-party dependencies retain their own licenses.
