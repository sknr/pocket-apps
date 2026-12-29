import {
  DEFAULT_TARGET_SCORE,
  MAX_PLAYERS,
  PLAYER_COLORS,
  type RoundEntry,
  calculateRoundScore,
  hasEntryContent,
  normalizeRoundEntry,
} from './scoring';

export const MAX_PAST_GAMES = 50;

export interface Player {
  id: string;
  name: string;
  color: string;
}

export interface CompletedGamePlayer {
  name: string;
  color: string;
  score: number;
  rank: number;
  isWinner: boolean;
  flip7Count: number;
  bustCount: number;
}

export interface CompletedGame {
  id: string;
  playedAt: string;
  targetScore: number;
  roundCount: number;
  players: CompletedGamePlayer[];
}

export interface FamilyPlayerStats {
  name: string;
  color: string;
  gamesPlayed: number;
  wins: number;
  winRate: number;
  totalScore: number;
  bestScore: number;
  avgScore: number;
  totalFlip7s: number;
  totalBusts: number;
}

export interface GameState {
  phase: 'setup' | 'playing';
  targetScore: number;
  players: Player[];
  rounds: Record<string, RoundEntry>[];
  currentRound: Record<string, RoundEntry>;
  savedNames: string[];
  showWinner: boolean;
  pastGames: CompletedGame[];
  activeGameId: string | null;
}

export interface RankedPlayer extends Player {
  score: number;
  rank: number;
  isLeader: boolean;
  isWinner: boolean;
  flip7Count: number;
  bustCount: number;
}

export type GameAction =
  | { type: 'START_GAME'; names: string[]; targetScore: number }
  | { type: 'SET_CURRENT_ENTRY'; playerId: string; entry: RoundEntry }
  | { type: 'CLEAR_CURRENT_ENTRY'; playerId: string }
  | { type: 'FINISH_ROUND' }
  | {
      type: 'EDIT_PAST_ENTRY';
      roundIndex: number;
      playerId: string;
      entry: RoundEntry;
    }
  | { type: 'UNDO_LAST_ROUND' }
  | { type: 'CONTINUE_PLAYING' }
  | { type: 'PLAY_AGAIN' }
  | { type: 'BACK_TO_SETUP' }
  | { type: 'DELETE_PAST_GAME'; gameId: string }
  | { type: 'CLEAR_PAST_GAMES' };

export function createInitialState(
  savedNames: string[] = [],
  pastGames: CompletedGame[] = []
): GameState {
  return {
    phase: 'setup',
    targetScore: DEFAULT_TARGET_SCORE,
    players: [],
    rounds: [],
    currentRound: {},
    savedNames,
    showWinner: false,
    pastGames,
    activeGameId: null,
  };
}

function makeGameId(): string {
  return `g-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function upsertCompletedGame(state: GameState): CompletedGame[] {
  const gameId = state.activeGameId ?? makeGameId();
  const existing = state.pastGames.find((g) => g.id === gameId);
  const ranked = getRankedPlayers(state).sort(
    (a, b) => a.rank - b.rank || b.score - a.score
  );

  const snapshot: CompletedGame = {
    id: gameId,
    playedAt: existing?.playedAt ?? new Date().toISOString(),
    targetScore: state.targetScore,
    roundCount: state.rounds.length,
    players: ranked.map((p) => ({
      name: p.name,
      color: p.color,
      score: p.score,
      rank: p.rank,
      isWinner: p.isWinner,
      flip7Count: p.flip7Count,
      bustCount: p.bustCount,
    })),
  };

  const remaining = state.pastGames.filter((g) => g.id !== gameId);
  return [snapshot, ...remaining].slice(0, MAX_PAST_GAMES);
}

export function getFamilyStats(
  pastGames: CompletedGame[]
): FamilyPlayerStats[] {
  const map = new Map<
    string,
    {
      name: string;
      color: string;
      gamesPlayed: number;
      wins: number;
      totalScore: number;
      bestScore: number;
      totalFlip7s: number;
      totalBusts: number;
    }
  >();

  // Process oldest to newest so name casing & color reflect most recent game
  for (let i = pastGames.length - 1; i >= 0; i -= 1) {
    const game = pastGames[i];
    for (const player of game.players) {
      const key = player.name.trim().toLowerCase();
      if (!key) continue;
      const existing = map.get(key);
      if (!existing) {
        map.set(key, {
          name: player.name,
          color: player.color,
          gamesPlayed: 1,
          wins: player.isWinner ? 1 : 0,
          totalScore: player.score,
          bestScore: player.score,
          totalFlip7s: player.flip7Count,
          totalBusts: player.bustCount,
        });
      } else {
        existing.name = player.name;
        existing.color = player.color;
        existing.gamesPlayed += 1;
        existing.wins += player.isWinner ? 1 : 0;
        existing.totalScore += player.score;
        existing.bestScore = Math.max(existing.bestScore, player.score);
        existing.totalFlip7s += player.flip7Count;
        existing.totalBusts += player.bustCount;
      }
    }
  }

  return Array.from(map.values())
    .map((entry) => ({
      ...entry,
      winRate:
        entry.gamesPlayed > 0
          ? Math.round((entry.wins / entry.gamesPlayed) * 100)
          : 0,
      avgScore:
        entry.gamesPlayed > 0
          ? Math.round(entry.totalScore / entry.gamesPlayed)
          : 0,
    }))
    .sort(
      (a, b) =>
        b.wins - a.wins ||
        b.winRate - a.winRate ||
        b.bestScore - a.bestScore ||
        b.avgScore - a.avgScore
    );
}

function makePlayerId(index: number, name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `p-${index}-${slug || 'spieler'}-${Date.now().toString(36)}`;
}

function mergeSavedNames(existing: string[], newNames: string[]): string[] {
  const seen = new Set<string>();
  const merged: string[] = [];
  for (const raw of [...newNames, ...existing]) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(trimmed);
  }
  return merged.slice(0, MAX_PLAYERS);
}

export function getPlayerScore(state: GameState, playerId: string): number {
  let total = 0;
  for (const round of state.rounds) {
    const entry = round[playerId];
    if (entry) {
      total += calculateRoundScore(entry).total;
    }
  }
  return total;
}

export function getRankedPlayers(state: GameState): RankedPlayer[] {
  const raw = state.players.map((player) => {
    let score = 0;
    let flip7Count = 0;
    let bustCount = 0;
    for (const round of state.rounds) {
      const entry = round[player.id];
      if (!entry) continue;
      const breakdown = calculateRoundScore(entry);
      score += breakdown.total;
      if (breakdown.isFlip7) flip7Count += 1;
      if (entry.isBust) bustCount += 1;
    }
    return { ...player, score, flip7Count, bustCount };
  });

  const maxScore = raw.length > 0 ? Math.max(...raw.map((p) => p.score)) : 0;
  const hasWinner = maxScore >= state.targetScore;
  const sortedScores = Array.from(new Set(raw.map((p) => p.score))).sort(
    (a, b) => b - a
  );

  return raw.map((player) => ({
    ...player,
    rank: sortedScores.indexOf(player.score) + 1,
    isLeader: maxScore > 0 && player.score === maxScore,
    isWinner: hasWinner && player.score === maxScore,
  }));
}

export function hasReachedTarget(state: GameState): boolean {
  return state.players.some(
    (player) => getPlayerScore(state, player.id) >= state.targetScore
  );
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'START_GAME': {
      const cleanNames = action.names.map((n) => n.trim()).filter(Boolean);
      if (cleanNames.length < 2) return state;
      const targetScore =
        Number.isFinite(action.targetScore) && action.targetScore > 0
          ? Math.round(action.targetScore)
          : DEFAULT_TARGET_SCORE;

      const players: Player[] = cleanNames.map((name, idx) => ({
        id: makePlayerId(idx, name),
        name,
        color: PLAYER_COLORS[idx % PLAYER_COLORS.length],
      }));

      return {
        ...state,
        phase: 'playing',
        targetScore,
        players,
        rounds: [],
        currentRound: {},
        savedNames: mergeSavedNames(state.savedNames, cleanNames),
        showWinner: false,
        activeGameId: makeGameId(),
      };
    }

    case 'SET_CURRENT_ENTRY': {
      return {
        ...state,
        currentRound: {
          ...state.currentRound,
          [action.playerId]: normalizeRoundEntry(action.entry),
        },
      };
    }

    case 'CLEAR_CURRENT_ENTRY': {
      const next = { ...state.currentRound };
      delete next[action.playerId];
      return {
        ...state,
        currentRound: next,
      };
    }

    case 'FINISH_ROUND': {
      if (state.players.length === 0) return state;
      const allEntered = state.players.every((player) =>
        hasEntryContent(state.currentRound[player.id])
      );
      if (!allEntered) return state;

      const completedRound: Record<string, RoundEntry> = {};
      for (const player of state.players) {
        completedRound[player.id] = normalizeRoundEntry(
          state.currentRound[player.id]
        );
      }

      const activeGameId = state.activeGameId ?? makeGameId();
      const nextState: GameState = {
        ...state,
        rounds: [...state.rounds, completedRound],
        currentRound: {},
        activeGameId,
      };

      const reachedTarget = hasReachedTarget(nextState);
      const alreadySaved = nextState.pastGames.some(
        (g) => g.id === activeGameId
      );

      return {
        ...nextState,
        showWinner: reachedTarget,
        pastGames:
          reachedTarget || alreadySaved
            ? upsertCompletedGame(nextState)
            : nextState.pastGames,
      };
    }

    case 'EDIT_PAST_ENTRY': {
      if (action.roundIndex < 0 || action.roundIndex >= state.rounds.length) {
        return state;
      }
      const nextRounds = state.rounds.map((round, idx) => {
        if (idx !== action.roundIndex) return round;
        return {
          ...round,
          [action.playerId]: normalizeRoundEntry(action.entry),
        };
      });
      const nextState: GameState = {
        ...state,
        rounds: nextRounds,
      };
      const isSaved =
        state.activeGameId !== null &&
        state.pastGames.some((g) => g.id === state.activeGameId);
      return {
        ...nextState,
        pastGames: isSaved
          ? upsertCompletedGame(nextState)
          : nextState.pastGames,
      };
    }

    case 'UNDO_LAST_ROUND': {
      if (state.rounds.length === 0) return state;
      const lastRound = state.rounds[state.rounds.length - 1];
      return {
        ...state,
        rounds: state.rounds.slice(0, -1),
        currentRound: { ...lastRound },
        showWinner: false,
      };
    }

    case 'CONTINUE_PLAYING': {
      return {
        ...state,
        showWinner: false,
      };
    }

    case 'PLAY_AGAIN': {
      return {
        ...state,
        rounds: [],
        currentRound: {},
        showWinner: false,
        activeGameId: makeGameId(),
      };
    }

    case 'BACK_TO_SETUP': {
      return {
        ...state,
        phase: 'setup',
        rounds: [],
        currentRound: {},
        showWinner: false,
        activeGameId: null,
      };
    }

    case 'DELETE_PAST_GAME': {
      return {
        ...state,
        pastGames: state.pastGames.filter((g) => g.id !== action.gameId),
      };
    }

    case 'CLEAR_PAST_GAMES': {
      return {
        ...state,
        pastGames: [],
      };
    }

    default:
      return state;
  }
}

export function isValidGameState(value: unknown): value is GameState {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  if (candidate.phase !== 'setup' && candidate.phase !== 'playing')
    return false;
  if (typeof candidate.targetScore !== 'number' || candidate.targetScore <= 0) {
    return false;
  }
  if (!Array.isArray(candidate.players)) return false;
  if (!Array.isArray(candidate.rounds)) return false;
  if (!candidate.currentRound || typeof candidate.currentRound !== 'object') {
    return false;
  }
  if (!Array.isArray(candidate.savedNames)) return false;
  if (
    candidate.pastGames !== undefined &&
    !Array.isArray(candidate.pastGames)
  ) {
    return false;
  }
  return true;
}
