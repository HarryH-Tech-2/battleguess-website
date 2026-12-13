import { describe, expect, it } from 'vitest';
import { addGuess, yearDirectionHint } from './guessHistory';

describe('addGuess', () => {
  it('puts the newest guess first', () => {
    expect(addGuess(addGuess([], 'Hastings'), ' Agincourt ')).toEqual(['Agincourt', 'Hastings']);
  });
  it('moves a repeated guess to the top, ignoring case', () => {
    expect(addGuess(['Agincourt', 'Hastings'], 'hastings')).toEqual(['hastings', 'Agincourt']);
  });
  it('ignores blank guesses', () => {
    expect(addGuess(['Hastings'], '  ')).toEqual(['Hastings']);
  });
});

describe('yearDirectionHint', () => {
  it('points toward the real year', () => {
    expect(yearDirectionHint(1400, 1815)).toBe('Much later...');
    expect(yearDirectionHint(1780, 1815)).toBe('A bit later...');
    expect(yearDirectionHint(1850, 1815)).toBe('A bit earlier...');
    expect(yearDirectionHint(1900, 1815)).toBe('Much earlier...');
    expect(yearDirectionHint(200, -480)).toBe('Much earlier...');
  });
  it('is silent for a close or unreadable guess', () => {
    expect(yearDirectionHint(1810, 1815)).toBeNull();
    expect(yearDirectionHint(NaN, 1815)).toBeNull();
  });
});
