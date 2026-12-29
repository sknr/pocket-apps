import { SetupScreen } from './components/SetupScreen';
import { Scoreboard } from './components/Scoreboard';
import { useGameStorage } from './hooks/useGameStorage';

export default function App() {
  const [state, dispatch] = useGameStorage();

  if (state.phase === 'setup') {
    return (
      <SetupScreen
        initialNames={state.players.map((p) => p.name)}
        initialTargetScore={state.targetScore}
        savedNames={state.savedNames}
        pastGames={state.pastGames}
        onStartGame={(names, targetScore) =>
          dispatch({ type: 'START_GAME', names, targetScore })
        }
        onDeletePastGame={(gameId) =>
          dispatch({ type: 'DELETE_PAST_GAME', gameId })
        }
        onClearPastGames={() => dispatch({ type: 'CLEAR_PAST_GAMES' })}
      />
    );
  }

  return <Scoreboard state={state} dispatch={dispatch} />;
}
