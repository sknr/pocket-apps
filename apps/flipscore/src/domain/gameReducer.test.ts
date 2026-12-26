import { describe, expect, it } from 'vitest';
import {
  createInitialState,
  gameReducer,
  getPlayerScore,
  getRankedPlayers,
  isValidGameState,
} from './gameReducer';

describe('gameReducer', () => {
  it('starts a game and remembers player names', () => {
    const state = gameReducer(createInitialState(), {
      type: 'START_GAME',
      names: ['Anna', 'Ben'],
      targetScore: 200,
    });

    expect(state.phase).toBe('playing');
    expect(state.players).toHaveLength(2);
    expect(state.savedNames).toEqual(['Anna', 'Ben']);
  });

  it('finishes a round and fills unentered players with 0', () => {
    let state = gameReducer(createInitialState(), {
      type: 'START_GAME',
      names: ['Anna', 'Ben'],
      targetScore: 200,
    });
    const [anna, ben] = state.players;

    state = gameReducer(state, {
      type: 'SET_CURRENT_ENTRY',
      playerId: anna.id,
      entry: {
        numberCards: [10, 12],
        plusModifiers: [],
        hasX2: false,
        isBust: false,
      },
    });

    state = gameReducer(state, { type: 'FINISH_ROUND' });

    expect(state.rounds).toHaveLength(1);
    expect(state.currentRound).toEqual({});
    expect(getPlayerScore(state, anna.id)).toBe(22);
    expect(getPlayerScore(state, ben.id)).toBe(0);
  });

  it('triggers winner modal when target score is reached and supports tie detection', () => {
    let state = gameReducer(createInitialState(), {
      type: 'START_GAME',
      names: ['Anna', 'Ben'],
      targetScore: 40,
    });
    const [anna, ben] = state.players;

    state = gameReducer(state, {
      type: 'SET_CURRENT_ENTRY',
      playerId: anna.id,
      entry: {
        numberCards: [10, 10],
        plusModifiers: [],
        hasX2: true,
        isBust: false,
      },
    });
    // Wait: duplicates are stripped -> [10] * 2 = 20. Use [10, 12] * 2 = 44.
    state = gameReducer(state, {
      type: 'SET_CURRENT_ENTRY',
      playerId: anna.id,
      entry: {
        numberCards: [10, 12],
        plusModifiers: [],
        hasX2: true,
        isBust: false,
      },
    });
    state = gameReducer(state, {
      type: 'SET_CURRENT_ENTRY',
      playerId: ben.id,
      entry: {
        numberCards: [10, 12],
        plusModifiers: [],
        hasX2: true,
        isBust: false,
      },
    });

    state = gameReducer(state, { type: 'FINISH_ROUND' });
    expect(state.showWinner).toBe(true);

    const ranked = getRankedPlayers(state);
    expect(ranked.every((p) => p.isWinner && p.rank === 1)).toBe(true);

    state = gameReducer(state, { type: 'CONTINUE_PLAYING' });
    expect(state.showWinner).toBe(false);
  });

  it('edits past entries and undoes last round cleanly', () => {
    let state = gameReducer(createInitialState(), {
      type: 'START_GAME',
      names: ['Anna', 'Ben'],
      targetScore: 200,
    });
    const [anna] = state.players;

    state = gameReducer(state, {
      type: 'SET_CURRENT_ENTRY',
      playerId: anna.id,
      entry: {
        numberCards: [5],
        plusModifiers: [],
        hasX2: false,
        isBust: false,
      },
    });
    state = gameReducer(state, { type: 'FINISH_ROUND' });
    expect(getPlayerScore(state, anna.id)).toBe(5);

    state = gameReducer(state, {
      type: 'EDIT_PAST_ENTRY',
      roundIndex: 0,
      playerId: anna.id,
      entry: {
        numberCards: [12],
        plusModifiers: [10],
        hasX2: false,
        isBust: false,
      },
    });
    expect(getPlayerScore(state, anna.id)).toBe(22);

    state = gameReducer(state, { type: 'UNDO_LAST_ROUND' });
    expect(state.rounds).toHaveLength(0);
    expect(state.currentRound[anna.id].numberCards).toEqual([12]);
  });

  it('resets scores on PLAY_AGAIN while keeping players', () => {
    let state = gameReducer(createInitialState(), {
      type: 'START_GAME',
      names: ['Anna', 'Ben'],
      targetScore: 200,
    });
    const [anna] = state.players;

    state = gameReducer(state, {
      type: 'SET_CURRENT_ENTRY',
      playerId: anna.id,
      entry: {
        numberCards: [12],
        plusModifiers: [],
        hasX2: false,
        isBust: false,
      },
    });
    state = gameReducer(state, { type: 'FINISH_ROUND' });
    state = gameReducer(state, { type: 'PLAY_AGAIN' });

    expect(state.phase).toBe('playing');
    expect(state.players).toHaveLength(2);
    expect(state.rounds).toHaveLength(0);
    expect(getPlayerScore(state, anna.id)).toBe(0);
  });

  it('validates persisted state shape safely', () => {
    expect(isValidGameState(createInitialState())).toBe(true);
    expect(isValidGameState(null)).toBe(false);
    expect(isValidGameState({ phase: 'broken' })).toBe(false);
  });
});
