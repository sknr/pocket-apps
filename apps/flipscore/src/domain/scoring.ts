export const NUMBER_CARDS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;
export const PLUS_MODIFIERS = [2, 4, 6, 8, 10] as const;
export const FLIP7_CARD_COUNT = 7;
export const FLIP7_BONUS_POINTS = 15;
export const DEFAULT_TARGET_SCORE = 200;
export const MIN_TARGET_SCORE = 100;
export const MAX_TARGET_SCORE = 1000;
export const MAX_PLAYERS = 18;

export function clampTargetScore(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_TARGET_SCORE;
  return Math.min(
    MAX_TARGET_SCORE,
    Math.max(MIN_TARGET_SCORE, Math.round(value))
  );
}

export const PLAYER_COLORS = [
  '#0D9488', // Teal
  '#F97316', // Coral
  '#EAB308', // Sunny Yellow
  '#EC4899', // Retro Pink
  '#2563EB', // Cobalt
  '#16A34A', // Mint Green
  '#9333EA', // Plum
  '#DC2626', // Tomato Red
] as const;

export interface RoundEntry {
  numberCards: number[];
  plusModifiers: number[];
  hasX2: boolean;
  isBust: boolean;
}

export interface ScoreBreakdown {
  numberSum: number;
  multiplied: number;
  modifierSum: number;
  flip7Bonus: number;
  isFlip7: boolean;
  total: number;
  formula: string;
}

export function createEmptyRoundEntry(): RoundEntry {
  return {
    numberCards: [],
    plusModifiers: [],
    hasX2: false,
    isBust: false,
  };
}

export function normalizeRoundEntry(entry: RoundEntry): RoundEntry {
  const uniqueNumbers = Array.from(
    new Set(
      entry.numberCards.filter((n) => Number.isInteger(n) && n >= 0 && n <= 12)
    )
  )
    .sort((a, b) => a - b)
    .slice(0, FLIP7_CARD_COUNT);

  const uniqueModifiers = Array.from(
    new Set(
      entry.plusModifiers.filter((m) =>
        (PLUS_MODIFIERS as readonly number[]).includes(m)
      )
    )
  ).sort((a, b) => a - b);

  return {
    numberCards: uniqueNumbers,
    plusModifiers: uniqueModifiers,
    hasX2: Boolean(entry.hasX2),
    isBust: Boolean(entry.isBust),
  };
}

export function calculateRoundScore(entry: RoundEntry): ScoreBreakdown {
  if (entry.isBust) {
    return {
      numberSum: 0,
      multiplied: 0,
      modifierSum: 0,
      flip7Bonus: 0,
      isFlip7: false,
      total: 0,
      formula: 'BUST = 0',
    };
  }

  const normalized = normalizeRoundEntry(entry);
  const numberSum = normalized.numberCards.reduce((sum, n) => sum + n, 0);
  const multiplied = normalized.hasX2 ? numberSum * 2 : numberSum;
  const modifierSum = normalized.plusModifiers.reduce((sum, m) => sum + m, 0);
  const isFlip7 = normalized.numberCards.length === FLIP7_CARD_COUNT;
  const flip7Bonus = isFlip7 ? FLIP7_BONUS_POINTS : 0;
  const total = multiplied + modifierSum + flip7Bonus;

  const parts: string[] = [];
  if (normalized.numberCards.length > 0) {
    const sumExpr =
      normalized.numberCards.length === 1
        ? `${normalized.numberCards[0]}`
        : `(${normalized.numberCards.join(' + ')})`;
    parts.push(normalized.hasX2 ? `${sumExpr} × 2` : sumExpr);
  } else if (normalized.hasX2) {
    parts.push('0 × 2');
  }

  for (const mod of normalized.plusModifiers) {
    parts.push(`+ ${mod}`);
  }

  if (isFlip7) {
    parts.push(`+ ${FLIP7_BONUS_POINTS} (Flip 7)`);
  }

  const formula = parts.length > 0 ? `${parts.join(' ')} = ${total}` : '0';

  return {
    numberSum,
    multiplied,
    modifierSum,
    flip7Bonus,
    isFlip7,
    total,
    formula,
  };
}

export function hasEntryContent(entry: RoundEntry | undefined): boolean {
  if (!entry) return false;
  return (
    entry.isBust ||
    entry.hasX2 ||
    entry.numberCards.length > 0 ||
    entry.plusModifiers.length > 0
  );
}
