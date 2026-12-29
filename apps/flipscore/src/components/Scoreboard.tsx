import {
  type PointerEvent as ReactPointerEvent,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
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
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [menuPos, setMenuPos] = useState<{ top: number; right: number }>({
    top: 60,
    right: 16,
  });
  const [highlightedIndex, setHighlightedIndex] = useState<number | null>(null);
  const menuBtnRef = useRef<HTMLButtonElement | null>(null);
  const isMenuPointerDownRef = useRef(false);
  const pointerHandledClickRef = useRef(false);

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
    setShowResetConfirm(true);
  }

  function handleConfirmResetScores() {
    setShowResetConfirm(false);
    dispatch({ type: 'PLAY_AGAIN' });
  }

  const menuItems = [
    {
      id: 'board',
      label: t.common.familyBoard,
      icon: <Trophy className="w-4 h-4 text-[#CA8A04]" />,
      disabled: false,
      dividerBefore: false,
      badge:
        state.pastGames.length > 0 ? (
          <span className="ml-auto text-[11px] font-black text-[#0F766E] tabular-nums">
            {state.pastGames.length}
          </span>
        ) : null,
      onSelect: () => {
        setShowMenu(false);
        setShowBoard(true);
      },
    },
    {
      id: 'undo',
      label: t.scoreboard.undoLastRound,
      icon: <Undo2 className="w-4 h-4 text-[#0D9488]" />,
      disabled: state.rounds.length === 0,
      dividerBefore: false,
      badge: null,
      onSelect: handleUndoRound,
    },
    {
      id: 'reset',
      label: t.scoreboard.resetScores,
      icon: <RotateCcw className="w-4 h-4 text-[#F97316]" />,
      disabled: false,
      dividerBefore: false,
      badge: null,
      onSelect: handleResetScores,
    },
    {
      id: 'players',
      label: t.scoreboard.changePlayers,
      icon: <Users className="w-4 h-4 text-[#EAB308]" />,
      disabled: false,
      dividerBefore: true,
      badge: null,
      onSelect: handleConfirmNewGame,
    },
    {
      id: 'rules',
      label: t.common.rules,
      icon: <BookOpen className="w-4 h-4 text-[#0D9488]" />,
      disabled: false,
      dividerBefore: false,
      badge: null,
      onSelect: () => {
        setShowMenu(false);
        setShowRules(true);
      },
    },
    {
      id: 'lang',
      label: t.common.languageLabel,
      icon: <Globe className="w-4 h-4 text-[#0D9488]" />,
      disabled: false,
      dividerBefore: true,
      badge: (
        <span className="ml-auto text-[11px] font-black uppercase px-1.5 py-0.5 rounded bg-[#CCFBF1] text-[#0F766E]">
          {locale}
        </span>
      ),
      onSelect: () => {
        setLocale(locale === 'de' ? 'en' : 'de');
        setShowMenu(false);
      },
    },
  ];

  function toggleMenu() {
    if (showMenu) {
      setShowMenu(false);
      setHighlightedIndex(null);
      return;
    }
    const rect = menuBtnRef.current?.getBoundingClientRect();
    if (rect) {
      setMenuPos({
        top: rect.bottom + 8,
        right: Math.max(8, window.innerWidth - rect.right),
      });
    }
    setHighlightedIndex(null);
    setShowMenu(true);
  }

  function findMenuIndexAtPoint(
    clientX: number,
    clientY: number
  ): number | null {
    const el = document
      .elementFromPoint(clientX, clientY)
      ?.closest<HTMLElement>('[data-menu-index]');
    if (!el) return null;
    const raw = el.getAttribute('data-menu-index');
    if (raw === null) return null;
    const idx = Number.parseInt(raw, 10);
    if (!Number.isFinite(idx)) return null;
    const item = menuItems[idx];
    if (!item || item.disabled) return null;
    return idx;
  }

  function handleMenuPointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    isMenuPointerDownRef.current = true;
    pointerHandledClickRef.current = false;
    e.currentTarget.setPointerCapture(e.pointerId);
    setHighlightedIndex(findMenuIndexAtPoint(e.clientX, e.clientY));
  }

  function handleMenuPointerMove(e: ReactPointerEvent<HTMLDivElement>) {
    if (!isMenuPointerDownRef.current && e.pointerType !== 'mouse') return;
    setHighlightedIndex(findMenuIndexAtPoint(e.clientX, e.clientY));
  }

  function handleMenuPointerUp(e: ReactPointerEvent<HTMLDivElement>) {
    if (!isMenuPointerDownRef.current) return;
    isMenuPointerDownRef.current = false;
    const idx = findMenuIndexAtPoint(e.clientX, e.clientY);
    setHighlightedIndex(null);
    if (idx !== null) {
      pointerHandledClickRef.current = true;
      menuItems[idx]?.onSelect();
    }
  }

  function handleMenuPointerCancel() {
    isMenuPointerDownRef.current = false;
    setHighlightedIndex(null);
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
              ref={menuBtnRef}
              type="button"
              onClick={toggleMenu}
              aria-label={t.scoreboard.openMenuAria}
              aria-expanded={showMenu}
              aria-haspopup="menu"
              className="w-10 h-10 rounded-xl bg-white border-2 border-[#115E59] retro-shadow-sm flex items-center justify-center text-[#134E4A] active:translate-y-0.5 transition"
            >
              <MoreVertical className="w-5 h-5" />
            </button>

            {showMenu &&
              createPortal(
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => {
                    setShowMenu(false);
                    setHighlightedIndex(null);
                  }}
                >
                  <div
                    role="menu"
                    style={{ top: menuPos.top, right: menuPos.right }}
                    onClick={(e) => e.stopPropagation()}
                    onPointerDown={handleMenuPointerDown}
                    onPointerMove={handleMenuPointerMove}
                    onPointerUp={handleMenuPointerUp}
                    onPointerCancel={handleMenuPointerCancel}
                    onPointerLeave={() => {
                      if (!isMenuPointerDownRef.current) {
                        setHighlightedIndex(null);
                      }
                    }}
                    className="fixed z-50 w-52 bg-white rounded-2xl border-2 border-[#115E59] retro-shadow overflow-hidden py-1 animate-pop-in touch-none select-none"
                  >
                    {menuItems.map((item, idx) => {
                      const isHighlighted =
                        highlightedIndex === idx && !item.disabled;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="menuitem"
                          data-menu-index={idx}
                          disabled={item.disabled}
                          onClick={() => {
                            if (pointerHandledClickRef.current) {
                              pointerHandledClickRef.current = false;
                              return;
                            }
                            if (!item.disabled) item.onSelect();
                          }}
                          className={`w-full px-3.5 py-2.5 text-left text-sm font-bold flex items-center gap-2.5 disabled:opacity-40 transition-colors ${
                            item.dividerBefore
                              ? 'border-t border-[#115E59]/10'
                              : ''
                          } ${
                            isHighlighted
                              ? 'bg-[#CCFBF1] text-[#0F766E]'
                              : 'text-[#134E4A]'
                          }`}
                        >
                          {item.icon}
                          {item.label}
                          {item.badge}
                        </button>
                      );
                    })}
                  </div>
                </div>,
                document.body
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

      {/* Reset Scores Confirmation Modal */}
      {showResetConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#134E4A]/55 backdrop-blur-[2px] p-4"
          onClick={() => setShowResetConfirm(false)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-label={t.scoreboard.resetConfirmTitle}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xs bg-[#FFF8EB] rounded-3xl border-2 border-[#115E59] retro-shadow p-5 animate-pop-in text-center"
          >
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#FFEDD5] border-2 border-[#F97316] mb-3">
              <RotateCcw className="w-6 h-6 text-[#C2410C]" />
            </div>
            <h2 className="font-black text-lg text-[#134E4A] leading-tight">
              {t.scoreboard.resetConfirmTitle}
            </h2>
            <p className="mt-1.5 text-xs font-semibold text-[#0F766E] leading-relaxed">
              {t.scoreboard.resetConfirmBody}
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="h-11 rounded-xl bg-white border-2 border-[#115E59]/35 font-extrabold text-sm text-[#134E4A] active:translate-y-0.5 transition"
              >
                {t.common.cancel}
              </button>
              <button
                type="button"
                onClick={handleConfirmResetScores}
                className="h-11 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white border-2 border-[#9A3412] retro-shadow-coral retro-press font-black text-sm transition"
              >
                {t.scoreboard.resetConfirmAction}
              </button>
            </div>
          </div>
        </div>
      )}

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
