import { History, X } from 'lucide-react';
import { type GameState, getPlayerScore } from '../domain/gameReducer';
import { calculateRoundScore } from '../domain/scoring';
import { useSwipeToDismiss } from '../hooks/useSwipeToDismiss';
import { useI18n } from '../i18n/I18nContext';

interface HistoryModalProps {
  state: GameState;
  onEditCell: (roundIndex: number, playerId: string) => void;
  onClose: () => void;
}

export function HistoryModal({
  state,
  onEditCell,
  onClose,
}: HistoryModalProps) {
  const { t } = useI18n();
  const swipe = useSwipeToDismiss(onClose, { baseBackdropOpacity: 0.5 });

  return (
    <div
      className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-[#134E4A]/50 backdrop-blur-[2px] p-0 sm:p-4"
      style={swipe.backdropStyle}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.history.title}
        onAnimationEnd={swipe.onSheetAnimationEnd}
        style={swipe.sheetStyle}
        className={`w-full max-w-lg bg-[#FFF8EB] rounded-t-3xl sm:rounded-3xl border-2 border-[#115E59] max-h-[82dvh] flex flex-col overflow-hidden ${swipe.sheetAnimationClass}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          {...swipe.dragHandlers}
          className="bg-white border-b-2 border-[#115E59]/15 shrink-0 touch-none select-none cursor-grab active:cursor-grabbing"
        >
          <div className="pt-2.5 pb-1 flex justify-center sm:hidden">
            <div className="w-12 h-1.5 rounded-full bg-[#0D9488]/35" />
          </div>
          <div className="px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <History className="w-5 h-5 text-[#0D9488]" />
              <h2 className="font-black text-lg text-[#134E4A]">
                {t.history.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.common.close}
              className="w-9 h-9 rounded-xl bg-[#FFF8EB] border-2 border-[#115E59]/25 flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-4 overflow-auto flex-1 safe-pb">
          {state.rounds.length === 0 ? (
            <div className="text-center py-10 text-[#0F766E]/75 font-bold text-sm">
              {t.history.empty}
            </div>
          ) : (
            <>
              <p className="text-[11px] font-bold text-[#0F766E]/75 mb-2.5">
                {t.history.editHint}
              </p>
              <div className="overflow-x-auto rounded-2xl border-2 border-[#115E59] bg-white">
                <table className="w-full border-collapse text-sm tabular-nums">
                  <thead>
                    <tr className="bg-[#CCFBF1] border-b-2 border-[#115E59]">
                      <th className="py-2.5 px-3 text-left font-black text-[#134E4A] sticky left-0 bg-[#CCFBF1] z-10">
                        {t.history.roundShort}
                      </th>
                      {state.players.map((player) => (
                        <th
                          key={player.id}
                          className="py-2.5 px-3 text-center font-extrabold text-[#134E4A] whitespace-nowrap"
                        >
                          <span className="inline-flex items-center gap-1.5">
                            <span
                              className="w-2.5 h-2.5 rounded-full inline-block"
                              style={{ backgroundColor: player.color }}
                            />
                            {player.name}
                          </span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {state.rounds.map((round, roundIndex) => (
                      <tr
                        key={roundIndex}
                        className="border-b border-[#115E59]/15 last:border-b-0"
                      >
                        <td className="py-2 px-3 font-black text-[#0F766E] sticky left-0 bg-white">
                          {roundIndex + 1}
                        </td>
                        {state.players.map((player) => {
                          const entry = round[player.id];
                          const breakdown = entry
                            ? calculateRoundScore(entry)
                            : null;
                          return (
                            <td key={player.id} className="p-1 text-center">
                              <button
                                type="button"
                                onClick={() =>
                                  onEditCell(roundIndex, player.id)
                                }
                                className={`w-full py-1.5 px-2 rounded-lg font-extrabold transition active:scale-95 ${
                                  entry?.isBust
                                    ? 'bg-[#FEE2E2] text-[#B91C1C]'
                                    : breakdown?.isFlip7
                                      ? 'bg-[#FEF08A] text-[#713F12]'
                                      : 'hover:bg-[#F0FDFA] text-[#134E4A]'
                                }`}
                              >
                                {entry?.isBust
                                  ? '0 ★'
                                  : (breakdown?.total ?? 0)}
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-[#FFF8EB] border-t-2 border-[#115E59]">
                      <td className="py-2.5 px-3 font-black text-[#134E4A] sticky left-0 bg-[#FFF8EB]">
                        Σ
                      </td>
                      {state.players.map((player) => (
                        <td
                          key={player.id}
                          className="py-2.5 px-3 text-center font-black text-[#0D9488]"
                        >
                          {getPlayerScore(state, player.id)}
                        </td>
                      ))}
                    </tr>
                  </tfoot>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
