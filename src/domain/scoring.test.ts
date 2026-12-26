import { describe, expect, it } from 'vitest';
import {
  calculateRoundScore,
  createEmptyRoundEntry,
  hasEntryContent,
} from './scoring';

describe('calculateRoundScore', () => {
  it('returns 0 for an empty hand', () => {
    const result = calculateRoundScore(createEmptyRoundEntry());
    expect(result.total).toBe(0);
    expect(result.isFlip7).toBe(false);
    expect(result.formula).toBe('0');
  });

  it('sums normal number cards including 0', () => {
    const result = calculateRoundScore({
      numberCards: [0, 3, 7, 12],
      plusModifiers: [],
      hasX2: false,
      isBust: false,
    });
    expect(result.numberSum).toBe(22);
    expect(result.total).toBe(22);
    expect(result.isFlip7).toBe(false);
  });

  it('applies x2 only to number cards BEFORE plus modifiers', () => {
    const result = calculateRoundScore({
      numberCards: [5, 10],
      plusModifiers: [4, 2],
      hasX2: true,
      isBust: false,
    });
    expect(result.numberSum).toBe(15);
    expect(result.multiplied).toBe(30);
    expect(result.modifierSum).toBe(6);
    expect(result.total).toBe(36);
    expect(result.formula).toBe('(5 + 10) × 2 + 2 + 4 = 36');
  });

  it('awards Flip 7 bonus (+15) at exactly 7 unique number cards', () => {
    const result = calculateRoundScore({
      numberCards: [1, 2, 3, 4, 5, 6, 7],
      plusModifiers: [10],
      hasX2: true,
      isBust: false,
    });
    // (28 * 2) + 10 + 15 = 81
    expect(result.isFlip7).toBe(true);
    expect(result.flip7Bonus).toBe(15);
    expect(result.total).toBe(81);
  });

  it('deduplicates and caps number cards at 7', () => {
    const result = calculateRoundScore({
      numberCards: [1, 1, 2, 3, 4, 5, 6, 7, 8],
      plusModifiers: [],
      hasX2: false,
      isBust: false,
    });
    // Unique sorted first 7: [1,2,3,4,5,6,7] -> 28 + 15 Flip 7 = 43
    expect(result.isFlip7).toBe(true);
    expect(result.numberSum).toBe(28);
    expect(result.total).toBe(43);
  });

  it('overrides everything to 0 when isBust is true', () => {
    const result = calculateRoundScore({
      numberCards: [1, 2, 3, 4, 5, 6, 7],
      plusModifiers: [2, 4, 6, 8, 10],
      hasX2: true,
      isBust: true,
    });
    expect(result.total).toBe(0);
    expect(result.isFlip7).toBe(false);
    expect(result.formula).toBe('BUST = 0');
  });

  it('handles 0 card with x2 and plus modifier', () => {
    const result = calculateRoundScore({
      numberCards: [0],
      plusModifiers: [2],
      hasX2: true,
      isBust: false,
    });
    expect(result.total).toBe(2);
  });
});

describe('hasEntryContent', () => {
  it('returns false for undefined or empty entry', () => {
    expect(hasEntryContent(undefined)).toBe(false);
    expect(hasEntryContent(createEmptyRoundEntry())).toBe(false);
  });

  it('returns true when bust or any card/modifier is set', () => {
    expect(hasEntryContent({ ...createEmptyRoundEntry(), isBust: true })).toBe(
      true
    );
    expect(
      hasEntryContent({ ...createEmptyRoundEntry(), numberCards: [0] })
    ).toBe(true);
    expect(hasEntryContent({ ...createEmptyRoundEntry(), hasX2: true })).toBe(
      true
    );
  });
});
