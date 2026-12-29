import { useState, type FormEvent } from 'react';
import {
  BookOpen,
  Globe,
  Layers,
  Play,
  Plus,
  Sparkles,
  Target,
  Trophy,
  X,
} from 'lucide-react';
import type { CompletedGame } from '../domain/gameReducer';
import {
  DEFAULT_TARGET_SCORE,
  MAX_PLAYERS,
  MAX_TARGET_SCORE,
  MIN_TARGET_SCORE,
  PLAYER_COLORS,
  clampTargetScore,
} from '../domain/scoring';
import { useI18n } from '../i18n/I18nContext';
import { FamilyBoardModal } from './FamilyBoardModal';
import { RulesModal } from './RulesModal';

interface SetupScreenProps {
  initialNames?: string[];
  initialTargetScore?: number;
  savedNames: string[];
  pastGames: CompletedGame[];
  onStartGame: (names: string[], targetScore: number) => void;
  onDeletePastGame: (gameId: string) => void;
  onClearPastGames: () => void;
}

const TARGET_PRESETS = [100, 150, 200, 300] as const;

export function SetupScreen({
  initialNames = [],
  initialTargetScore = DEFAULT_TARGET_SCORE,
  savedNames,
  pastGames,
  onStartGame,
  onDeletePastGame,
  onClearPastGames,
}: SetupScreenProps) {
  const { locale, setLocale, t } = useI18n();
  const [names, setNames] = useState<string[]>(() =>
    initialNames.length >= 2
      ? initialNames.slice(0, MAX_PLAYERS)
      : savedNames.length >= 2
        ? savedNames.slice(0, 4)
        : ['', '']
  );
  const [targetScore, setTargetScore] = useState<number>(initialTargetScore);
  const [customInput, setCustomInput] = useState(() =>
    (TARGET_PRESETS as readonly number[]).includes(initialTargetScore)
      ? ''
      : String(initialTargetScore)
  );
  const [error, setError] = useState<string | null>(null);
  const [showBoard, setShowBoard] = useState(false);
  const [showRules, setShowRules] = useState(false);

  const normalizedExisting = new Set(
    names.map((n) => n.trim().toLowerCase()).filter(Boolean)
  );

  const availableSavedNames = savedNames.filter(
    (name) => !normalizedExisting.has(name.trim().toLowerCase())
  );

  function updateName(index: number, value: string) {
    setError(null);
    setNames((prev) => prev.map((item, idx) => (idx === index ? value : item)));
  }

  function addPlayerSlot(initialName = '') {
    setError(null);
    if (names.length >= MAX_PLAYERS) return;
    const emptyIdx = names.findIndex((n) => !n.trim());
    if (initialName && emptyIdx !== -1) {
      updateName(emptyIdx, initialName);
      return;
    }
    setNames((prev) => [...prev, initialName]);
  }

  function removePlayerSlot(index: number) {
    setError(null);
    if (names.length <= 2) {
      updateName(index, '');
      return;
    }
    setNames((prev) => prev.filter((_, idx) => idx !== index));
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const cleaned = names.map((n) => n.trim()).filter(Boolean);

    if (cleaned.length < 2) {
      setError(t.setup.minPlayersError);
      return;
    }

    const seen = new Set<string>();
    for (const name of cleaned) {
      const key = name.toLowerCase();
      if (seen.has(key)) {
        setError(t.setup.duplicateNameError(name));
        return;
      }
      seen.add(key);
    }

    const rawTarget = customInput.trim()
      ? parseInt(customInput, 10)
      : targetScore;
    onStartGame(cleaned, clampTargetScore(rawTarget));
  }

  function handleCustomTarget(value: string) {
    setCustomInput(value);
    const parsed = parseInt(value, 10);
    if (
      Number.isFinite(parsed) &&
      parsed >= MIN_TARGET_SCORE &&
      parsed <= MAX_TARGET_SCORE
    ) {
      setTargetScore(parsed);
    }
  }

  function handleCustomTargetBlur() {
    if (!customInput.trim()) return;
    const parsed = parseInt(customInput, 10);
    const clamped = clampTargetScore(parsed);
    setTargetScore(clamped);
    setCustomInput(
      (TARGET_PRESETS as readonly number[]).includes(clamped)
        ? ''
        : String(clamped)
    );
  }

  return (
    <div className="min-h-dvh bg-retro-dots flex flex-col">
      <main className="w-full max-w-md mx-auto flex-1 px-4 safe-pt pb-2 sm:pb-6 flex flex-col gap-3.5 sm:gap-5">
        {/* Retro Brand Header */}
        <header className="text-center pt-1.5 sm:pt-4">
          <div className="inline-flex items-center gap-2 bg-[#0D9488] text-white px-4 sm:px-5 py-1.5 sm:py-2 rounded-2xl border-2 border-[#115E59] retro-shadow -rotate-1">
            <span className="text-2xl sm:text-3xl font-black tracking-wider">
              FLIP
            </span>
            <span className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#FACC15] text-[#C2410C] text-2xl sm:text-3xl font-black border-2 border-[#A16207]">
              7
            </span>
          </div>
          <p className="mt-2 sm:mt-3 text-xs sm:text-sm font-semibold text-[#0F766E]">
            {t.setup.tagline}
          </p>
          <div className="mt-2 sm:mt-3 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setShowBoard(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border-2 border-[#115E59] retro-shadow-sm text-xs font-extrabold text-[#134E4A] hover:bg-[#FEFCE8] active:translate-y-0.5 transition"
            >
              <Trophy className="w-3.5 h-3.5 text-[#CA8A04]" />
              {t.common.familyBoard}
              {pastGames.length > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-[#FEF08A] text-[#713F12] text-[10px] font-black tabular-nums leading-none">
                  {pastGames.length}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setShowRules(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border-2 border-[#115E59] retro-shadow-sm text-xs font-extrabold text-[#0F766E] hover:bg-[#F0FDFA] active:translate-y-0.5 transition"
            >
              <BookOpen className="w-3.5 h-3.5" />
              {t.common.rules}
            </button>
            <button
              type="button"
              onClick={() => setLocale(locale === 'de' ? 'en' : 'de')}
              aria-label={t.common.switchLanguageAria}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white border-2 border-[#115E59] retro-shadow-sm text-xs font-extrabold text-[#0F766E] hover:bg-[#F0FDFA] active:translate-y-0.5 transition"
            >
              <Globe className="w-3.5 h-3.5" />
              <span className="uppercase">{locale}</span>
            </button>
          </div>
        </header>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-3 sm:gap-5 flex-1"
        >
          {/* Player Names Card */}
          <section className="bg-white rounded-3xl border-2 border-[#115E59] retro-shadow p-3.5 sm:p-4 flex flex-col gap-2.5 sm:gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-[#134E4A]">
                {t.setup.playersCount(
                  names.filter((n) => n.trim()).length,
                  MAX_PLAYERS
                )}
              </h2>
              {names.length < MAX_PLAYERS && (
                <button
                  type="button"
                  onClick={() => addPlayerSlot()}
                  className="inline-flex items-center gap-1 text-xs font-extrabold px-3 py-1.5 rounded-xl bg-[#CCFBF1] text-[#0F766E] border-2 border-[#0D9488] hover:bg-[#99F6E4] active:translate-y-0.5 transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {t.setup.addPlayer}
                </button>
              )}
            </div>

            <div className="flex flex-col gap-2.5">
              {names.map((name, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span
                    className="w-9 h-9 shrink-0 rounded-xl border-2 border-[#115E59] flex items-center justify-center text-white font-black text-sm shadow-xs"
                    style={{
                      backgroundColor:
                        PLAYER_COLORS[idx % PLAYER_COLORS.length],
                    }}
                  >
                    {name.trim() ? name.trim()[0].toUpperCase() : idx + 1}
                  </span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => updateName(idx, e.target.value)}
                    placeholder={t.setup.playerPlaceholder(idx + 1)}
                    maxLength={18}
                    className="flex-1 min-w-0 h-11 px-3.5 rounded-xl bg-[#FFF8EB] border-2 border-[#0D9488]/40 focus:border-[#0D9488] focus:bg-white focus:outline-none text-base font-bold text-[#134E4A] placeholder:text-[#0F766E]/40 transition"
                  />
                  <button
                    type="button"
                    onClick={() => removePlayerSlot(idx)}
                    aria-label={t.setup.removePlayerAria(idx + 1)}
                    className="w-9 h-9 shrink-0 rounded-xl flex items-center justify-center text-[#0F766E]/60 hover:text-[#DC2626] hover:bg-[#FEE2E2] transition"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Saved Names Quick Picks */}
            {availableSavedNames.length > 0 && names.length < MAX_PLAYERS && (
              <div className="pt-2 border-t-2 border-dashed border-[#0D9488]/20">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#0F766E]/70 mb-2">
                  {t.setup.recentlyPlayed}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {availableSavedNames.map((saved) => (
                    <button
                      key={saved}
                      type="button"
                      onClick={() => addPlayerSlot(saved)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FEF9C3] border-2 border-[#EAB308] text-xs font-extrabold text-[#854D0E] active:scale-95 transition"
                    >
                      <Plus className="w-3 h-3" />
                      {saved}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {names.length >= MAX_PLAYERS && (
              <p className="text-[11px] font-extrabold text-[#9A3412] bg-[#FFEDD5] border border-[#FB923C]/60 rounded-xl px-3 py-2 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 shrink-0" />
                {t.setup.twoDecksHint}
              </p>
            )}

            {error && (
              <p className="text-xs font-bold text-[#B91C1C] bg-[#FEE2E2] border-2 border-[#F87171] rounded-xl px-3 py-2">
                {error}
              </p>
            )}
          </section>

          {/* Target Score Card */}
          <section className="bg-white rounded-3xl border-2 border-[#115E59] retro-shadow p-3.5 sm:p-4 flex flex-col gap-2.5 sm:gap-3">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-[#F97316]" />
              <h2 className="text-base font-extrabold text-[#134E4A]">
                {t.setup.targetScore}
              </h2>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {TARGET_PRESETS.map((preset) => {
                const active = targetScore === preset && !customInput;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setTargetScore(preset);
                      setCustomInput('');
                    }}
                    className={`h-11 rounded-xl border-2 font-black text-sm tabular-nums transition ${
                      active
                        ? 'bg-[#0D9488] text-white border-[#115E59] retro-shadow-sm'
                        : 'bg-[#FFF8EB] text-[#0F766E] border-[#0D9488]/30 hover:border-[#0D9488]'
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#0F766E]/80">
                {t.setup.customTarget}
              </span>
              <input
                type="number"
                inputMode="numeric"
                min={MIN_TARGET_SCORE}
                max={MAX_TARGET_SCORE}
                value={customInput}
                onChange={(e) => handleCustomTarget(e.target.value)}
                onBlur={handleCustomTargetBlur}
                placeholder={String(targetScore)}
                className="w-24 h-9 px-2.5 rounded-lg bg-[#FFF8EB] border-2 border-[#0D9488]/30 focus:border-[#0D9488] focus:outline-none text-sm font-black text-center tabular-nums"
              />
            </div>
          </section>

          <div className="mt-auto pt-1 sm:pt-2 safe-pb">
            <button
              type="submit"
              className="w-full h-13 sm:h-14 rounded-2xl bg-[#F97316] hover:bg-[#EA580C] text-white border-2 border-[#9A3412] retro-shadow-coral retro-press font-black text-lg flex items-center justify-center gap-2 transition"
            >
              <Play className="w-5 h-5 fill-current" />
              {t.setup.startGame}
            </button>
            <p className="mt-2 text-center text-[11px] font-semibold text-[#0F766E]/70 flex items-center justify-center gap-1">
              <Sparkles className="w-3 h-3 text-[#EAB308]" />
              {t.setup.autoSavedHint}
            </p>
          </div>
        </form>
      </main>

      {showBoard && (
        <FamilyBoardModal
          pastGames={pastGames}
          onDeleteGame={onDeletePastGame}
          onClearAll={onClearPastGames}
          onClose={() => setShowBoard(false)}
        />
      )}

      {showRules && <RulesModal onClose={() => setShowRules(false)} />}
    </div>
  );
}
