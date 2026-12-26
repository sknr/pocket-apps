import { SetupScreen } from './components/SetupScreen';
import { Scoreboard } from './components/Scoreboard';
import { useGameStorage } from './hooks/useGameStorage';

export default function App() {
  const [state, dispatch] = useGameStorage();

  if (state.phase === 'setup') {
    return (
      <SetupScreen
        savedNames={state.savedNames}
        onStartGame={(names, targetScore) =>
          dispatch({ type: 'START_GAME', names, targetScore })
        }
      />
    );
  }

  return <Scoreboard state={state} dispatch={dispatch} />;
}
