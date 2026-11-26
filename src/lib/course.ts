import { getCollection } from 'astro:content';

export const COURSE_SIZE = 44;
export const SOURCE_URL = 'https://www.languagetransfer.org/turkish';
export const TRANSCRIPT_URL = 'https://www.languagetransfer.org/s/TR-GB-Language-Transfer-Introductory-Turkish-Mihalis-Eleftheriou-TRANSCRIPT-02.pdf';
export const arabic = (number: number) => number.toLocaleString('ar-u-nu-arab');
export const lessonUrl = (id: string) => '/lessons/' + id + '/';
export const getLessons = async () => (await getCollection('lessons', ({ data }) => data.status === 'published'))
  .sort((a, b) => a.data.number - b.data.number);
export const getGrammar = async () => (await getCollection('grammar'))
  .sort((a, b) => a.data.order - b.data.order);
export const getVocabulary = async () => (await getCollection('vocabulary'))
  .sort((a, b) => Number(a.data.firstLesson) - Number(b.data.firstLesson) || a.data.word.localeCompare(b.data.word, 'tr'));

export async function getCoverage() {
  const numbers = (await getLessons()).map((lesson) => lesson.data.number);
  const ranges: string[] = [];
  for (let i = 0; i < numbers.length; i++) {
    const start = numbers[i];
    let end = start;
    while (numbers[i + 1] === end + 1) end = numbers[++i];
    ranges.push(start === end ? arabic(start) : arabic(start) + '–' + arabic(end));
  }
  return 'الدروس ' + ranges.join(' و');
}
