import { Crown, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import type { RankedPlayer } from '../domain/gameReducer';
import { useI18n } from '../i18n/I18nContext';

interface WinnerModalProps {
  rankedPlayers: RankedPlayer[];
  roundCount: number;
  onPlayAgain: () => void;
  onContinue: () => void;
  onBackToSetup: () => void;
  onOpenBoard: () => void;
}

export function WinnerModal({
  rankedPlayers,
  roundCount,
  onPlayAgain,
  onContinue,
  onBackToSetup,
  onOpenBoard,
}: WinnerModalProps) {
  const { t } = useI18n();
  const sorted = [...rankedPlayers].sort(
    (a, b) => a.rank - b.rank || b.score - a.score
  );
  const winners = sorted.filter((p) => p.isWinner);
  const isTie = winners.length > 1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#134E4A]/65 backdrop-blur-xs p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.winner.dialogAria}
        className="w-full max-w-sm bg-[#FFF8EB] rounded-3xl border-2 border-[#115E59] retro-shadow p-5 animate-pop-in flex flex-col gap-4"
      >
        {/* Trophy Header */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#FACC15] border-2 border-[#A16207] retro-shadow-yellow mb-2">
            <Trophy className="w-9 h-9 text-[#854D0E]" />
          </div>
          <h2 className="text-2xl font-black text-[#134E4A]">
            {isTie ? t.winner.tie : t.winner.wins(winners[0]?.name ?? '')}
          </h2>
          <p className="text-xs font-bold text-[#0F766E] mt-0.5 flex items-center justify-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-[#EAB308]" />
            {t.winner.afterRounds(roundCount)}
          </p>
        </div>

        {/* Ranking List */}
        <div className="bg-white rounded-2xl border-2 border-[#115E59] divide-y divide-[#115E59]/15 overflow-hidden">
          {sorted.map((player) => (
            <div
              key={player.id}
              className={`px-3.5 py-2.5 flex items-center gap-3 ${
                player.isWinner ? 'bg-[#FEFCE8]' : ''
              }`}
            >
              <span className="w-6 font-black text-sm text-[#0F766E] tabular-nums text-center">
                {player.isWinner ? (
                  <Crown className="w-5 h-5 text-[#CA8A04] fill-[#FACC15] mx-auto" />
                ) : (
                  `${player.rank}.`
                )}
              </span>
              <span
                className="w-7 h-7 rounded-lg border-2 border-[#115E59] flex items-center justify-center text-white font-black text-xs shrink-0"
                style={{ backgroundColor: player.color }}
              >
                {player.name[0]?.toUpperCase() ?? '?'}
              </span>
              <div className="flex-1 min-w-0">
                <span className="font-extrabold text-sm text-[#134E4A] truncate block">
                  {player.name}
                </span>
                {player.flip7Count > 0 && (
                  <span className="text-[10px] font-bold text-[#CA8A04]">
                    {player.flip7Count}× Flip 7
                  </span>
                )}
              </div>
              <span className="font-black text-lg text-[#134E4A] tabular-nums">
                {player.score}
              </span>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={onPlayAgain}
            className="w-full h-12 rounded-2xl bg-[#F97316] text-white border-2 border-[#9A3412] retro-shadow-coral retro-press font-black text-base flex items-center justify-center gap-2 transition"
          >
            <RotateCcw className="w-4 h-4" />
            {t.winner.playAgain}
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onContinue}
              className="h-11 rounded-xl bg-white border-2 border-[#115E59] text-[#134E4A] font-extrabold text-sm active:translate-y-0.5 transition"
            >
              {t.winner.continuePlaying}
            </button>
            <button
              type="button"
              onClick={onBackToSetup}
              className="h-11 rounded-xl bg-[#CCFBF1] border-2 border-[#0D9488] text-[#0F766E] font-extrabold text-sm active:translate-y-0.5 transition"
            >
              {t.winner.newPlayers}
            </button>
          </div>
          <button
            type="button"
            onClick={onOpenBoard}
            className="w-full h-10 rounded-xl bg-[#FEFCE8] border-2 border-[#CA8A04]/60 text-[#854D0E] font-extrabold text-xs inline-flex items-center justify-center gap-1.5 active:translate-y-0.5 transition"
          >
            <Trophy className="w-3.5 h-3.5 text-[#CA8A04]" />
            {t.winner.viewFamilyBoard}
          </button>
        </div>
      </div>
    </div>
  );
}
