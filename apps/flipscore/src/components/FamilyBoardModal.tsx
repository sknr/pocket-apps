import { useState } from 'react';
import {
  Crown,
  Flame,
  History,
  Skull,
  Sparkles,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import { type CompletedGame, getFamilyStats } from '../domain/gameReducer';

interface FamilyBoardModalProps {
  pastGames: CompletedGame[];
  onDeleteGame: (gameId: string) => void;
  onClearAll: () => void;
  onClose: () => void;
}

type BoardTab = 'ranking' | 'games';

function formatGameDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function FamilyBoardModal({
  pastGames,
  onDeleteGame,
  onClearAll,
  onClose,
}: FamilyBoardModalProps) {
  const [tab, setTab] = useState<BoardTab>('ranking');
  const [confirmClear, setConfirmClear] = useState(false);

  const stats = getFamilyStats(pastGames);
  const highestScore =
    stats.length > 0 ? Math.max(...stats.map((s) => s.bestScore)) : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#134E4A]/55 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Family Board"
        className="w-full max-w-lg bg-[#FFF8EB] rounded-t-3xl sm:rounded-3xl border-2 border-[#115E59] animate-sheet-up max-h-[85dvh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 py-3.5 bg-white border-b-2 border-[#115E59]/15 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-[#FACC15] border-2 border-[#A16207] flex items-center justify-center">
              <Trophy className="w-4 h-4 text-[#854D0E]" />
            </span>
            <div>
              <h2 className="font-black text-lg text-[#134E4A] leading-tight">
                Family Board
              </h2>
              <p className="text-[11px] font-bold text-[#0F766E]">
                {pastGames.length}{' '}
                {pastGames.length === 1 ? 'Partie' : 'Partien'} gespeichert
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Schließen"
            className="w-9 h-9 rounded-xl bg-[#FFF8EB] border-2 border-[#115E59]/25 flex items-center justify-center shrink-0"
          >
            <X className="w-5 h-5 text-[#134E4A]" />
          </button>
        </div>

        {/* Tabs */}
        {pastGames.length > 0 && (
          <div className="px-4 pt-3 pb-1 shrink-0">
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#CCFBF1]/70 border-2 border-[#115E59]/20">
              <button
                type="button"
                onClick={() => setTab('ranking')}
                className={`h-9 rounded-xl font-extrabold text-xs inline-flex items-center justify-center gap-1.5 transition ${
                  tab === 'ranking'
                    ? 'bg-white text-[#134E4A] border-2 border-[#115E59] retro-shadow-sm'
                    : 'text-[#0F766E] border-2 border-transparent'
                }`}
              >
                <Crown className="w-3.5 h-3.5 text-[#CA8A04]" />
                Rangliste
              </button>
              <button
                type="button"
                onClick={() => setTab('games')}
                className={`h-9 rounded-xl font-extrabold text-xs inline-flex items-center justify-center gap-1.5 transition ${
                  tab === 'games'
                    ? 'bg-white text-[#134E4A] border-2 border-[#115E59] retro-shadow-sm'
                    : 'text-[#0F766E] border-2 border-transparent'
                }`}
              >
                <History className="w-3.5 h-3.5 text-[#0D9488]" />
                Partien ({pastGames.length})
              </button>
            </div>
          </div>
        )}

        {/* Body */}
        <div className="p-4 overflow-auto flex-1 safe-pb">
          {pastGames.length === 0 ? (
            <div className="text-center py-10 px-4">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#FEF9C3] border-2 border-[#EAB308] mb-3">
                <Trophy className="w-7 h-7 text-[#A16207]" />
              </div>
              <p className="font-black text-base text-[#134E4A]">
                Noch keine abgeschlossenen Partien
              </p>
              <p className="mt-1 text-xs font-semibold text-[#0F766E]/80">
                Sobald eine Runde die Zielpunktzahl erreicht, wird die Partie
                automatisch hier gespeichert.
              </p>
            </div>
          ) : tab === 'ranking' ? (
            <div className="flex flex-col gap-3">
              {/* Summary Strip */}
              <div className="grid grid-cols-3 gap-2">
                <div className="bg-white rounded-2xl border-2 border-[#115E59]/25 p-2.5 text-center">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#0F766E]/75">
                    Partien
                  </p>
                  <p className="text-lg font-black text-[#134E4A] tabular-nums leading-tight">
                    {pastGames.length}
                  </p>
                </div>
                <div className="bg-white rounded-2xl border-2 border-[#115E59]/25 p-2.5 text-center">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#0F766E]/75">
                    Spieler
                  </p>
                  <p className="text-lg font-black text-[#134E4A] tabular-nums leading-tight">
                    {stats.length}
                  </p>
                </div>
                <div className="bg-white rounded-2xl border-2 border-[#115E59]/25 p-2.5 text-center">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#0F766E]/75">
                    Rekord
                  </p>
                  <p className="text-lg font-black text-[#F97316] tabular-nums leading-tight">
                    {highestScore}
                  </p>
                </div>
              </div>

              {/* Player Leaderboard */}
              <div className="flex flex-col gap-2">
                {stats.map((player, idx) => (
                  <div
                    key={player.name.toLowerCase()}
                    className={`bg-white rounded-2xl border-2 p-3 flex items-center gap-3 ${
                      idx === 0 && player.wins > 0
                        ? 'border-[#CA8A04] bg-[#FEFCE8] retro-shadow-yellow'
                        : 'border-[#115E59] retro-shadow-sm'
                    }`}
                  >
                    <span className="w-6 text-center font-black text-sm text-[#0F766E] tabular-nums shrink-0">
                      {idx === 0 && player.wins > 0 ? (
                        <Crown className="w-5 h-5 text-[#CA8A04] fill-[#FACC15] mx-auto" />
                      ) : (
                        `${idx + 1}.`
                      )}
                    </span>

                    <span
                      className="w-9 h-9 rounded-xl border-2 border-[#115E59] flex items-center justify-center text-white font-black text-sm shrink-0"
                      style={{ backgroundColor: player.color }}
                    >
                      {player.name[0]?.toUpperCase() ?? '?'}
                    </span>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-extrabold text-sm text-[#134E4A] truncate">
                          {player.name}
                        </span>
                        <span className="font-black text-sm text-[#0D9488] tabular-nums shrink-0">
                          {player.wins} {player.wins === 1 ? 'Sieg' : 'Siege'}
                        </span>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] font-bold text-[#0F766E]/80 tabular-nums">
                        <span>{player.gamesPlayed} Sp.</span>
                        <span>{player.winRate}%</span>
                        <span>Ø {player.avgScore}</span>
                        <span className="inline-flex items-center gap-0.5 text-[#EA580C]">
                          <Flame className="w-3 h-3" />
                          {player.bestScore}
                        </span>
                        {player.totalFlip7s > 0 && (
                          <span className="inline-flex items-center gap-0.5 text-[#A16207]">
                            <Sparkles className="w-3 h-3" />
                            {player.totalFlip7s}
                          </span>
                        )}
                        {player.totalBusts > 0 && (
                          <span className="inline-flex items-center gap-0.5 text-[#B91C1C]">
                            <Skull className="w-3 h-3" />
                            {player.totalBusts}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {pastGames.map((game) => (
                <article
                  key={game.id}
                  className="bg-white rounded-2xl border-2 border-[#115E59] retro-shadow-sm overflow-hidden"
                >
                  <div className="px-3.5 py-2 bg-[#CCFBF1]/60 border-b border-[#115E59]/15 flex items-center justify-between gap-2">
                    <div className="text-[11px] font-extrabold text-[#0F766E] truncate">
                      <span>{formatGameDate(game.playedAt)}</span>
                      <span className="mx-1.5 opacity-40">·</span>
                      <span>
                        {game.roundCount}{' '}
                        {game.roundCount === 1 ? 'Rd.' : 'Rdn.'}
                      </span>
                      <span className="mx-1.5 opacity-40">·</span>
                      <span>Ziel {game.targetScore}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteGame(game.id)}
                      aria-label="Partie löschen"
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-[#0F766E]/60 hover:text-[#DC2626] hover:bg-[#FEE2E2] shrink-0 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="divide-y divide-[#115E59]/10">
                    {game.players.map((player) => (
                      <div
                        key={player.name}
                        className={`px-3.5 py-2 flex items-center gap-2.5 ${
                          player.isWinner ? 'bg-[#FEFCE8]' : ''
                        }`}
                      >
                        <span className="w-5 text-center font-black text-xs text-[#0F766E] tabular-nums shrink-0">
                          {player.isWinner ? (
                            <Crown className="w-4 h-4 text-[#CA8A04] fill-[#FACC15] mx-auto" />
                          ) : (
                            `${player.rank}.`
                          )}
                        </span>
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: player.color }}
                        />
                        <span className="flex-1 min-w-0 font-bold text-sm text-[#134E4A] truncate">
                          {player.name}
                        </span>
                        <span className="font-black text-sm text-[#134E4A] tabular-nums shrink-0">
                          {player.score}
                        </span>
                      </div>
                    ))}
                  </div>
                </article>
              ))}

              {/* Clear All */}
              <div className="pt-1 flex justify-end">
                {!confirmClear ? (
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F766E]/75 hover:text-[#DC2626] px-2.5 py-1.5 rounded-xl transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Alle Partien löschen
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#B91C1C]">
                      Wirklich alle löschen?
                    </span>
                    <button
                      type="button"
                      onClick={() => setConfirmClear(false)}
                      className="text-xs font-bold px-2.5 py-1 rounded-lg bg-white border border-[#115E59]/30 text-[#134E4A]"
                    >
                      Abbrechen
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmClear(false);
                        onClearAll();
                      }}
                      className="text-xs font-black px-2.5 py-1 rounded-lg bg-[#DC2626] text-white"
                    >
                      Löschen
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
