import { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Globe,
  History,
  MoreVertical,
  RotateCcw,
  Trophy,
  Undo2,
  Users,
} from 'lucide-react';
import {
  type GameAction,
  type GameState,
  getRankedPlayers,
} from '../domain/gameReducer';
import { hasEntryContent } from '../domain/scoring';
import { useI18n } from '../i18n/I18nContext';
import { PlayerCard } from './PlayerCard';
import { CardPickerSheet } from './CardPickerSheet';
import { FamilyBoardModal } from './FamilyBoardModal';
import { HistoryModal } from './HistoryModal';
import { RulesModal } from './RulesModal';
import { WinnerModal } from './WinnerModal';

interface ScoreboardProps {
  state: GameState;
  dispatch: (action: GameAction) => void;
}

type SheetTarget =
  | { kind: 'current'; playerId: string }
  | { kind: 'history'; roundIndex: number; playerId: string }
  | null;

export function Scoreboard({ state, dispatch }: ScoreboardProps) {
  const { locale, setLocale, t } = useI18n();
  const [sheetTarget, setSheetTarget] = useState<SheetTarget>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [showBoard, setShowBoard] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  const rankedPlayers = getRankedPlayers(state);
  const roundNumber = state.rounds.length + 1;
  const enteredCount = state.players.filter((p) =>
    hasEntryContent(state.currentRound[p.id])
  ).length;
  const allEntered = enteredCount === state.players.length;

  const activePlayer = sheetTarget
    ? (state.players.find((p) => p.id === sheetTarget.playerId) ?? null)
    : null;

  const activeInitialEntry =
    sheetTarget?.kind === 'current'
      ? state.currentRound[sheetTarget.playerId]
      : sheetTarget?.kind === 'history'
        ? state.rounds[sheetTarget.roundIndex]?.[sheetTarget.playerId]
        : undefined;

  function handleConfirmNewGame() {
    setShowMenu(false);
    dispatch({ type: 'BACK_TO_SETUP' });
  }

  function handleUndoRound() {
    setShowMenu(false);
    dispatch({ type: 'UNDO_LAST_ROUND' });
  }

  function handleResetScores() {
    setShowMenu(false);
    dispatch({ type: 'PLAY_AGAIN' });
  }

  return (
    <div className="min-h-dvh bg-retro-dots flex flex-col">
      {/* Sticky Header */}
      <header className="sticky top-0 z-20 bg-[#FFF8EB]/95 backdrop-blur-xs border-b-2 border-[#115E59]/15 safe-pt">
        <div className="w-full max-w-md mx-auto px-4 pb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#0D9488] text-[#FACC15] font-black text-lg border-2 border-[#115E59] retro-shadow-sm">
              7
            </span>
            <div>
              <h1 className="font-black text-lg text-[#134E4A] leading-tight">
                {t.scoreboard.roundTitle(roundNumber)}
              </h1>
              <p className="text-[11px] font-bold text-[#0F766E]">
                {t.scoreboard.targetPoints(state.targetScore)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 relative">
            <button
              type="button"
              onClick={() => setShowHistory(true)}
              aria-label={t.scoreboard.openHistoryAria}
              className="h-10 px-3 rounded-xl bg-white border-2 border-[#115E59] retro-shadow-sm text-[#134E4A] font-extrabold text-xs inline-flex items-center gap-1.5 active:translate-y-0.5 transition"
            >
              <History className="w-4 h-4 text-[#0D9488]" />
              <span>{state.rounds.length}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowMenu((prev) => !prev)}
              aria-label={t.scoreboard.openMenuAria}
              className="w-10 h-10 rounded-xl bg-white border-2 border-[#115E59] retro-shadow-sm flex items-center justify-center text-[#134E4A] active:translate-y-0.5 transition"
            >
              <MoreVertical className="w-5 h-5" />
            </button>

            {showMenu && (
              <>
                <div
                  className="fixed inset-0 z-20"
                  onClick={() => setShowMenu(false)}
                />
                <div className="absolute right-0 top-12 z-30 w-52 bg-white rounded-2xl border-2 border-[#115E59] retro-shadow overflow-hidden py-1 animate-pop-in">
                  <button
                    type="button"
                    onClick={() => {
                      setShowMenu(false);
                      setShowBoard(true);
                    }}
                    className="w-full px-3.5 py-2.5 text-left text-sm font-bold text-[#134E4A] hover:bg-[#F0FDFA] flex items-center gap-2.5"
                  >
                    <Trophy className="w-4 h-4 text-[#CA8A04]" />
                    {t.common.familyBoard}
                    {state.pastGames.length > 0 && (
                      <span className="ml-auto text-[11px] font-black text-[#0F766E] tabular-nums">
                        {state.pastGames.length}
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={state.rounds.length === 0}
                    onClick={handleUndoRound}
                    className="w-full px-3.5 py-2.5 text-left text-sm font-bold text-[#134E4A] hover:bg-[#F0FDFA] disabled:opacity-40 flex items-center gap-2.5"
                  >
                    <Undo2 className="w-4 h-4 text-[#0D9488]" />
                    {t.scoreboard.undoLastRound}
                  </button>
                  <button
                    type="button"
                    onClick={handleResetScores}
                    className="w-full px-3.5 py-2.5 text-left text-sm font-bold text-[#134E4A] hover:bg-[#F0FDFA] flex items-center gap-2.5"
                  >
                    <RotateCcw className="w-4 h-4 text-[#F97316]" />
                    {t.scoreboard.resetScores}
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmNewGame}
                    className="w-full px-3.5 py-2.5 text-left text-sm font-bold text-[#134E4A] hover:bg-[#F0FDFA] flex items-center gap-2.5 border-t border-[#115E59]/10"
                  >
                    <Users className="w-4 h-4 text-[#EAB308]" />
                    {t.scoreboard.changePlayers}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowMenu(false);
                      setShowRules(true);
                    }}
                    className="w-full px-3.5 py-2.5 text-left text-sm font-bold text-[#134E4A] hover:bg-[#F0FDFA] flex items-center gap-2.5"
                  >
                    <BookOpen className="w-4 h-4 text-[#0D9488]" />
                    {t.common.rules}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLocale(locale === 'de' ? 'en' : 'de');
                      setShowMenu(false);
                    }}
                    className="w-full px-3.5 py-2.5 text-left text-sm font-bold text-[#134E4A] hover:bg-[#F0FDFA] flex items-center gap-2.5 border-t border-[#115E59]/10"
                  >
                    <Globe className="w-4 h-4 text-[#0D9488]" />
                    {t.common.languageLabel}
                    <span className="ml-auto text-[11px] font-black uppercase px-1.5 py-0.5 rounded bg-[#CCFBF1] text-[#0F766E]">
                      {locale}
                    </span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Player List */}
      <main className="w-full max-w-md mx-auto flex-1 px-4 pt-3 pb-28 flex flex-col gap-3">
        {rankedPlayers.map((player) => (
          <PlayerCard
            key={player.id}
            player={player}
            targetScore={state.targetScore}
            currentEntry={state.currentRound[player.id]}
            onSelect={() =>
              setSheetTarget({ kind: 'current', playerId: player.id })
            }
          />
        ))}
        <p className="text-center text-xs font-semibold text-[#0F766E]/65 pt-1">
          {t.scoreboard.tapPlayerHint}
        </p>
      </main>

      {/* Sticky Footer Action */}
      <footer className="fixed bottom-0 inset-x-0 z-10 bg-gradient-to-t from-[#FFF8EB] via-[#FFF8EB] to-[#FFF8EB]/0 pt-5 safe-pb">
        <div className="w-full max-w-md mx-auto px-4">
          <button
            type="button"
            disabled={!allEntered}
            onClick={() => dispatch({ type: 'FINISH_ROUND' })}
            className={`w-full h-14 rounded-2xl border-2 font-black text-base flex items-center justify-center gap-2 transition ${
              !allEntered
                ? 'bg-[#E5E7EB] text-[#6B7280] border-[#9CA3AF] cursor-not-allowed'
                : 'bg-[#F97316] hover:bg-[#EA580C] text-white border-[#9A3412] retro-shadow-coral retro-press'
            }`}
          >
            <CheckCircle2 className="w-5 h-5" />
            {allEntered
              ? t.scoreboard.finishRound(roundNumber)
              : t.scoreboard.remainingPlayers(
                  state.players.length - enteredCount
                )}
            <span className="text-xs font-black px-2 py-0.5 rounded-full bg-black/15 tabular-nums">
              {enteredCount}/{state.players.length}
            </span>
          </button>
        </div>
      </footer>

      {/* Card Picker Bottom Sheet */}
      {sheetTarget && activePlayer && (
        <CardPickerSheet
          player={activePlayer}
          roundNumber={
            sheetTarget.kind === 'history'
              ? sheetTarget.roundIndex + 1
              : roundNumber
          }
          initialEntry={activeInitialEntry}
          isEditingHistory={sheetTarget.kind === 'history'}
          onSave={(entry) => {
            if (sheetTarget.kind === 'current') {
              dispatch({
                type: 'SET_CURRENT_ENTRY',
                playerId: activePlayer.id,
                entry,
              });
            } else {
              dispatch({
                type: 'EDIT_PAST_ENTRY',
                roundIndex: sheetTarget.roundIndex,
                playerId: activePlayer.id,
                entry,
              });
            }
          }}
          onClear={() => {
            if (sheetTarget.kind === 'current') {
              dispatch({
                type: 'CLEAR_CURRENT_ENTRY',
                playerId: activePlayer.id,
              });
            }
          }}
          onClose={() => setSheetTarget(null)}
        />
      )}

      {/* History Modal */}
      {showHistory && (
        <HistoryModal
          state={state}
          onEditCell={(roundIndex, playerId) =>
            setSheetTarget({ kind: 'history', roundIndex, playerId })
          }
          onClose={() => setShowHistory(false)}
        />
      )}

      {/* Family Board Modal */}
      {showBoard && (
        <FamilyBoardModal
          pastGames={state.pastGames}
          onDeleteGame={(gameId) =>
            dispatch({ type: 'DELETE_PAST_GAME', gameId })
          }
          onClearAll={() => dispatch({ type: 'CLEAR_PAST_GAMES' })}
          onClose={() => setShowBoard(false)}
        />
      )}

      {/* Rules Modal */}
      {showRules && <RulesModal onClose={() => setShowRules(false)} />}

      {/* Winner Modal */}
      {state.showWinner && !showBoard && !showRules && (
        <WinnerModal
          rankedPlayers={rankedPlayers}
          roundCount={state.rounds.length}
          onPlayAgain={() => dispatch({ type: 'PLAY_AGAIN' })}
          onContinue={() => dispatch({ type: 'CONTINUE_PLAYING' })}
          onBackToSetup={() => dispatch({ type: 'BACK_TO_SETUP' })}
          onOpenBoard={() => setShowBoard(true)}
        />
      )}
    </div>
  );
}
