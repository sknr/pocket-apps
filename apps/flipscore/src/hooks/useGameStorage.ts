import { useEffect, useReducer } from 'react';
import {
  type GameState,
  createInitialState,
  gameReducer,
  isValidGameState,
} from '../domain/gameReducer';

const STORAGE_KEY = 'flipscore:v1';

function loadGameState(): GameState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed: unknown = JSON.parse(raw);
    if (isValidGameState(parsed)) {
      return {
        ...parsed,
        pastGames: Array.isArray(parsed.pastGames) ? parsed.pastGames : [],
        activeGameId:
          typeof parsed.activeGameId === 'string' ? parsed.activeGameId : null,
      };
    }
    return createInitialState();
  } catch {
    return createInitialState();
  }
}

export function useGameStorage() {
  const [state, dispatch] = useReducer(gameReducer, undefined, loadGameState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota or private-mode failures
    }
  }, [state]);

  return [state, dispatch] as const;
}
