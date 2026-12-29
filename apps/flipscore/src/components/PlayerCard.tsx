import { Crown, Flame, Plus, Skull, Sparkles } from 'lucide-react';
import type { RankedPlayer } from '../domain/gameReducer';
import {
  type RoundEntry,
  calculateRoundScore,
  hasEntryContent,
} from '../domain/scoring';
import { useI18n } from '../i18n/I18nContext';

interface PlayerCardProps {
  player: RankedPlayer;
  targetScore: number;
  currentEntry: RoundEntry | undefined;
  onSelect: () => void;
}

export function PlayerCard({
  player,
  targetScore,
  currentEntry,
  onSelect,
}: PlayerCardProps) {
  const { t } = useI18n();
  const hasEntry = hasEntryContent(currentEntry);
  const breakdown = currentEntry ? calculateRoundScore(currentEntry) : null;
  const progress = Math.min(
    100,
    Math.round((player.score / targetScore) * 100)
  );
  const remaining = Math.max(0, targetScore - player.score);
  const projectedScore = player.score + (breakdown?.total ?? 0);
  const projectedProgress = Math.min(
    100,
    Math.round((projectedScore / targetScore) * 100)
  );
  const projectedReachesTarget = projectedScore >= targetScore;

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`w-full text-left bg-white rounded-2xl border-2 p-3.5 transition active:translate-y-0.5 ${
        hasEntry && breakdown?.isFlip7
          ? 'border-[#CA8A04] bg-[#FEFCE8] retro-shadow-yellow'
          : hasEntry && currentEntry?.isBust
            ? 'border-[#C2410C] bg-[#FFF7ED] retro-shadow-coral'
            : 'border-[#115E59] retro-shadow hover:border-[#0D9488]'
      }`}
    >
      <div className="flex items-center gap-3">
        {/* Avatar */}
        <div className="relative shrink-0">
          <div
            className="w-12 h-12 rounded-2xl border-2 border-[#115E59] flex items-center justify-center text-white font-black text-xl shadow-xs"
            style={{ backgroundColor: player.color }}
          >
            {player.name[0]?.toUpperCase() ?? '?'}
          </div>
          {player.isLeader && (
            <span
              className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[#FACC15] border-2 border-[#A16207] flex items-center justify-center shadow-xs"
              title={t.playerCard.leaderTitle}
            >
              <Crown className="w-3.5 h-3.5 text-[#854D0E] fill-[#FEF08A]" />
            </span>
          )}
        </div>

        {/* Name, Score & Progress */}
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-extrabold text-base text-[#134E4A] truncate">
              {player.name}
            </span>
            <span className="text-2xl font-black text-[#134E4A] tabular-nums leading-none">
              {player.score}
            </span>
          </div>

          <div className="mt-2 h-2.5 w-full rounded-full bg-[#CCFBF1] border border-[#0D9488]/30 overflow-hidden relative">
            {/* Projected preview bar */}
            {hasEntry && breakdown && breakdown.total > 0 && (
              <div
                className="absolute inset-y-0 left-0 bg-[#FACC15] transition-all duration-300"
                style={{ width: `${projectedProgress}%` }}
              />
            )}
            {/* Current committed bar */}
            <div
              className="relative h-full rounded-full transition-all duration-300"
              style={{
                width: `${progress}%`,
                backgroundColor: player.color,
              }}
            />
          </div>

          <div className="mt-1 flex items-center justify-between text-[11px] font-bold text-[#0F766E]/75 tabular-nums">
            <span className={remaining === 0 ? 'text-[#B45309]' : ''}>
              {remaining === 0
                ? t.playerCard.targetReached
                : t.playerCard.remainingToTarget(remaining)}
            </span>
            {hasEntry && breakdown && breakdown.total > 0 && (
              <span
                className={
                  projectedReachesTarget
                    ? 'text-[#B45309] font-extrabold'
                    : 'text-[#0F766E]'
                }
              >
                →{' '}
                {projectedReachesTarget && remaining > 0
                  ? `${projectedScore} · ${t.playerCard.projectedTarget}`
                  : projectedScore}
              </span>
            )}
          </div>
        </div>

        {/* Round Entry Badge */}
        <div className="shrink-0 pl-1">
          {!hasEntry ? (
            <span className="w-12 h-12 rounded-xl border-2 border-dashed border-[#0D9488]/50 bg-[#F0FDFA] flex items-center justify-center text-[#0D9488]">
              <Plus className="w-6 h-6" />
            </span>
          ) : currentEntry?.isBust ? (
            <span className="min-w-12 h-12 px-2 rounded-xl bg-[#FEE2E2] border-2 border-[#DC2626] flex flex-col items-center justify-center text-[#B91C1C]">
              <Skull className="w-4 h-4" />
              <span className="text-[10px] font-black leading-tight">BUST</span>
            </span>
          ) : breakdown?.isFlip7 ? (
            <span className="min-w-14 h-12 px-2 rounded-xl bg-[#FACC15] border-2 border-[#A16207] flex flex-col items-center justify-center text-[#713F12]">
              <span className="inline-flex items-center gap-0.5 text-[9px] font-black leading-none uppercase">
                <Sparkles className="w-2.5 h-2.5" />
                Flip 7
              </span>
              <span className="text-sm font-black tabular-nums leading-tight">
                +{breakdown.total}
              </span>
            </span>
          ) : (
            <span className="min-w-12 h-12 px-2 rounded-xl bg-[#CCFBF1] border-2 border-[#0D9488] flex flex-col items-center justify-center text-[#0F766E]">
              {currentEntry?.hasX2 && (
                <Flame className="w-3 h-3 text-[#EA580C] -mb-0.5" />
              )}
              <span className="text-sm font-black tabular-nums leading-tight">
                +{breakdown?.total ?? 0}
              </span>
            </span>
          )}
        </div>
      </div>
    </button>
  );
}
