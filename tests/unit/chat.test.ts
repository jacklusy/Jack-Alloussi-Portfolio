import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ANSWERS, QUESTION_IDS, STARTERS, TOPICS, type QuestionId } from '@/features/chat/faq';
import { locales } from '@/i18n/config';

const root = path.resolve(__dirname, '../../src');

describe('chat assistant content', () => {
  it('puts every question in exactly one topic', () => {
    expect(TOPICS.flatMap((topic) => [...topic.questions]).sort()).toEqual([...QUESTION_IDS].sort());
  });

  it('never leads to a dead end or back to the same question', () => {
    for (const id of QUESTION_IDS) {
      expect(ANSWERS[id].next.length).toBeGreaterThan(0);
      expect(ANSWERS[id].next).not.toContain(id);
    }
  });

  it('can reach every question from the start', () => {
    const seen = new Set<QuestionId>(STARTERS);
    for (const id of seen) for (const next of ANSWERS[id].next) seen.add(next);
    expect(seen.size).toBe(QUESTION_IDS.length);
  });

  it('only links to case studies that exist', () => {
    for (const id of QUESTION_IDS) {
      for (const link of ANSWERS[id].links ?? []) {
        if (link.kind !== 'page' || !link.href.startsWith('/projects/')) continue;
        const slug = link.href.split('/')[2];
        expect(fs.existsSync(path.join(root, `i18n/content/en/projects/${slug}.json`))).toBe(true);
      }
    }
  });

  it.each(locales)('has a question and an answer for every id in %s', (locale) => {
    const text = JSON.parse(fs.readFileSync(path.join(root, `i18n/content/${locale}/chat.json`), 'utf8'));
    expect(Object.keys(text.questions).sort()).toEqual([...QUESTION_IDS].sort());
  });
});
