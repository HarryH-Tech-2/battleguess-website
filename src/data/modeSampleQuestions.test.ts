import { describe, expect, it } from 'vitest';
import { gameModeData } from './gameModeData';
import { getModeSampleQuestions } from './modeSampleQuestions';

describe('mode sample questions', () => {
  it('gives every mode three questions that never name the answer in the clues', () => {
    for (const mode of gameModeData) {
      const qs = getModeSampleQuestions(mode.slug);
      expect(qs, mode.slug).toHaveLength(3);
      for (const q of qs) {
        if (mode.slug !== 'reverse-year') {
          const core = q.answer.replace(/^(Battle of (the )?)/, '').split(' (')[0];
          expect(q.question.toLowerCase(), q.question).not.toContain(core.toLowerCase());
        }
      }
    }
  });
});
