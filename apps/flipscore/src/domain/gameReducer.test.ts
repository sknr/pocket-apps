import { describe, expect, it } from 'vitest';
import {
  createInitialState,
  gameReducer,
  getFamilyStats,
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

  it('blocks FINISH_ROUND until every player has an entry (cards or bust)', () => {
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

    const blocked = gameReducer(state, { type: 'FINISH_ROUND' });
    expect(blocked.rounds).toHaveLength(0);
    expect(blocked.currentRound[anna.id]).toBeDefined();

    state = gameReducer(state, {
      type: 'SET_CURRENT_ENTRY',
      playerId: ben.id,
      entry: {
        numberCards: [],
        plusModifiers: [],
        hasX2: false,
        isBust: true,
      },
    });

    state = gameReducer(state, { type: 'FINISH_ROUND' });
    expect(state.rounds).toHaveLength(1);
    expect(state.currentRound).toEqual({});
    expect(getPlayerScore(state, anna.id)).toBe(22);
    expect(getPlayerScore(state, ben.id)).toBe(0);
  });

  it('clamps targetScore between 100 and 1000 on START_GAME', () => {
    const low = gameReducer(createInitialState(), {
      type: 'START_GAME',
      names: ['Anna', 'Ben'],
      targetScore: 40,
    });
    expect(low.targetScore).toBe(100);

    const high = gameReducer(createInitialState(), {
      type: 'START_GAME',
      names: ['Anna', 'Ben'],
      targetScore: 2500,
    });
    expect(high.targetScore).toBe(1000);
  });

  it('triggers winner modal when target score is reached and supports tie detection', () => {
    let state = gameReducer(createInitialState(), {
      type: 'START_GAME',
      names: ['Anna', 'Ben'],
      targetScore: 100,
    });
    const [anna, ben] = state.players;

    state = gameReducer(state, {
      type: 'SET_CURRENT_ENTRY',
      playerId: anna.id,
      entry: {
        numberCards: [8, 9, 10, 11, 12],
        plusModifiers: [],
        hasX2: true,
        isBust: false,
      },
    });
    state = gameReducer(state, {
      type: 'SET_CURRENT_ENTRY',
      playerId: ben.id,
      entry: {
        numberCards: [8, 9, 10, 11, 12],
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
    const [anna, ben] = state.players;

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
    state = gameReducer(state, {
      type: 'SET_CURRENT_ENTRY',
      playerId: ben.id,
      entry: {
        numberCards: [],
        plusModifiers: [],
        hasX2: false,
        isBust: true,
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
    const [anna, ben] = state.players;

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
    state = gameReducer(state, {
      type: 'SET_CURRENT_ENTRY',
      playerId: ben.id,
      entry: {
        numberCards: [3],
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

  it('saves completed games to pastGames, updates in place on continue, and computes family stats', () => {
    let state = gameReducer(createInitialState(), {
      type: 'START_GAME',
      names: ['Anna', 'Ben'],
      targetScore: 100,
    });
    const [anna, ben] = state.players;

    state = gameReducer(state, {
      type: 'SET_CURRENT_ENTRY',
      playerId: anna.id,
      entry: {
        numberCards: [8, 9, 10, 11, 12],
        plusModifiers: [],
        hasX2: true,
        isBust: false,
      },
    });
    state = gameReducer(state, {
      type: 'SET_CURRENT_ENTRY',
      playerId: ben.id,
      entry: {
        numberCards: [],
        plusModifiers: [],
        hasX2: false,
        isBust: true,
      },
    });
    state = gameReducer(state, { type: 'FINISH_ROUND' });

    expect(state.pastGames).toHaveLength(1);
    expect(state.pastGames[0].roundCount).toBe(1);

    // Continue playing and finish another round -> updates same entry
    state = gameReducer(state, { type: 'CONTINUE_PLAYING' });
    state = gameReducer(state, {
      type: 'SET_CURRENT_ENTRY',
      playerId: anna.id,
      entry: {
        numberCards: [10],
        plusModifiers: [],
        hasX2: false,
        isBust: false,
      },
    });
    state = gameReducer(state, {
      type: 'SET_CURRENT_ENTRY',
      playerId: ben.id,
      entry: {
        numberCards: [12],
        plusModifiers: [],
        hasX2: false,
        isBust: false,
      },
    });
    state = gameReducer(state, { type: 'FINISH_ROUND' });

    expect(state.pastGames).toHaveLength(1);
    expect(state.pastGames[0].roundCount).toBe(2);

    const stats = getFamilyStats(state.pastGames);
    expect(stats).toHaveLength(2);
    expect(stats[0]).toMatchObject({
      name: 'Anna',
      wins: 1,
      gamesPlayed: 1,
      winRate: 100,
      bestScore: 110,
      avgScore: 110,
      totalBusts: 0,
    });
    expect(stats[1]).toMatchObject({
      name: 'Ben',
      wins: 0,
      gamesPlayed: 1,
      winRate: 0,
      bestScore: 12,
      totalBusts: 1,
    });

    const gameId = state.pastGames[0].id;
    state = gameReducer(state, { type: 'DELETE_PAST_GAME', gameId });
    expect(state.pastGames).toHaveLength(0);
  });

  it('validates persisted state shape safely', () => {
    expect(isValidGameState(createInitialState())).toBe(true);
    expect(isValidGameState(null)).toBe(false);
    expect(isValidGameState({ phase: 'broken' })).toBe(false);
    expect(
      isValidGameState({
        phase: 'setup',
        targetScore: 200,
        players: [],
        rounds: [],
        currentRound: {},
        savedNames: [],
        showWinner: false,
      })
    ).toBe(true);
  });
});
