import {
  type PointerEvent as ReactPointerEvent,
  useRef,
  useState,
} from 'react';
import { Check, RotateCcw, Skull, Sparkles, X } from 'lucide-react';
import {
  FLIP7_CARD_COUNT,
  NUMBER_CARDS,
  PLUS_MODIFIERS,
  type RoundEntry,
  calculateRoundScore,
  createEmptyRoundEntry,
} from '../domain/scoring';
import type { Player } from '../domain/gameReducer';
import { useI18n } from '../i18n/I18nContext';
import { FlipCardButton } from './FlipCardButton';

interface CardPickerSheetProps {
  player: Player;
  roundNumber: number;
  initialEntry: RoundEntry | undefined;
  isEditingHistory?: boolean;
  onSave: (entry: RoundEntry) => void;
  onClear?: () => void;
  onClose: () => void;
}

export function CardPickerSheet({
  player,
  roundNumber,
  initialEntry,
  isEditingHistory = false,
  onSave,
  onClear,
  onClose,
}: CardPickerSheetProps) {
  const { t } = useI18n();
  const [entry, setEntry] = useState<RoundEntry>(() =>
    initialEntry
      ? {
          numberCards: [...initialEntry.numberCards],
          plusModifiers: [...initialEntry.plusModifiers],
          hasX2: initialEntry.hasX2,
          isBust: initialEntry.isBust,
        }
      : createEmptyRoundEntry()
  );

  const breakdown = calculateRoundScore(entry);
  const atFlip7Limit = entry.numberCards.length >= FLIP7_CARD_COUNT;

  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [hasEntered, setHasEntered] = useState(false);
  const dragStartYRef = useRef(0);
  const dragStartTimeRef = useRef(0);
  const activePointerIdRef = useRef<number | null>(null);

  function handleDragStart(e: ReactPointerEvent<HTMLDivElement>) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if ((e.target as HTMLElement).closest('button')) return;
    activePointerIdRef.current = e.pointerId;
    dragStartYRef.current = e.clientY;
    dragStartTimeRef.current = performance.now();
    setHasEntered(true);
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function handleDragMove(e: ReactPointerEvent<HTMLDivElement>) {
    if (activePointerIdRef.current !== e.pointerId) return;
    const delta = e.clientY - dragStartYRef.current;
    setDragY(Math.max(0, delta));
  }

  function handleDragEnd(e: ReactPointerEvent<HTMLDivElement>) {
    if (activePointerIdRef.current !== e.pointerId) return;
    const delta = Math.max(0, e.clientY - dragStartYRef.current);
    const elapsed = Math.max(1, performance.now() - dragStartTimeRef.current);
    const velocity = delta / elapsed;
    activePointerIdRef.current = null;
    setIsDragging(false);

    if (delta >= 90 || (delta >= 40 && velocity >= 0.45)) {
      onClose();
      return;
    }
    setDragY(0);
  }

  function handleDragCancel(e: ReactPointerEvent<HTMLDivElement>) {
    if (activePointerIdRef.current !== e.pointerId) return;
    activePointerIdRef.current = null;
    setIsDragging(false);
    setDragY(0);
  }

  function toggleNumberCard(num: number) {
    setEntry((prev) => {
      const exists = prev.numberCards.includes(num);
      if (exists) {
        return {
          ...prev,
          isBust: false,
          numberCards: prev.numberCards.filter((n) => n !== num),
        };
      }
      if (prev.numberCards.length >= FLIP7_CARD_COUNT) {
        return prev;
      }
      return {
        ...prev,
        isBust: false,
        numberCards: [...prev.numberCards, num].sort((a, b) => a - b),
      };
    });
  }

  function togglePlusModifier(mod: number) {
    setEntry((prev) => {
      const exists = prev.plusModifiers.includes(mod);
      return {
        ...prev,
        isBust: false,
        plusModifiers: exists
          ? prev.plusModifiers.filter((m) => m !== mod)
          : [...prev.plusModifiers, mod].sort((a, b) => a - b),
      };
    });
  }

  function toggleX2() {
    setEntry((prev) => ({
      ...prev,
      isBust: false,
      hasX2: !prev.hasX2,
    }));
  }

  function toggleBust() {
    setEntry((prev) => ({
      ...prev,
      isBust: !prev.isBust,
    }));
  }

  function handleReset() {
    setEntry(createEmptyRoundEntry());
  }

  function handleSave() {
    const isEmpty =
      !entry.isBust &&
      !entry.hasX2 &&
      entry.numberCards.length === 0 &&
      entry.plusModifiers.length === 0;

    if (isEmpty && !isEditingHistory && onClear) {
      onClear();
      onClose();
      return;
    }

    onSave(entry);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#134E4A]/50 backdrop-blur-[2px]"
      style={
        dragY > 0
          ? {
              backgroundColor: `rgba(19, 78, 74, ${Math.max(0.1, 0.5 - dragY / 600)})`,
            }
          : undefined
      }
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.cardPicker.sheetAria(player.name, roundNumber)}
        onAnimationEnd={() => setHasEntered(true)}
        style={
          hasEntered || isDragging || dragY > 0
            ? {
                transform: `translateY(${dragY}px)`,
                transition: isDragging
                  ? 'none'
                  : 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1)',
              }
            : undefined
        }
        className={`w-full max-w-md bg-[#FFF8EB] rounded-t-3xl border-t-2 border-x-2 border-[#115E59] flex flex-col max-h-[92dvh] ${
          hasEntered || isDragging || dragY > 0 ? '' : 'animate-sheet-up'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag Zone (Handle + Header) */}
        <div
          onPointerDown={handleDragStart}
          onPointerMove={handleDragMove}
          onPointerUp={handleDragEnd}
          onPointerCancel={handleDragCancel}
          className="shrink-0 touch-none select-none cursor-grab active:cursor-grabbing"
        >
          {/* Drag Handle */}
          <div className="pt-2.5 pb-1 flex justify-center">
            <div className="w-12 h-1.5 rounded-full bg-[#0D9488]/35" />
          </div>

          {/* Sheet Header */}
          <div className="px-4 pb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="w-9 h-9 rounded-xl border-2 border-[#115E59] flex items-center justify-center text-white font-black text-base shrink-0"
                style={{ backgroundColor: player.color }}
              >
                {player.name[0]?.toUpperCase() ?? '?'}
              </span>
              <div className="min-w-0">
                <h2 className="font-black text-base text-[#134E4A] truncate leading-tight">
                  {player.name}
                </h2>
                <p className="text-[11px] font-bold text-[#0F766E]">
                  {t.cardPicker.roundLabel(roundNumber)}
                  {isEditingHistory ? t.cardPicker.correctionSuffix : ''}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.common.close}
              className="w-9 h-9 rounded-xl bg-white border-2 border-[#115E59]/30 flex items-center justify-center text-[#134E4A] active:scale-95 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Live Total Banner */}
        <div className="px-4 pb-3 shrink-0">
          <div
            className={`rounded-2xl border-2 px-4 py-2.5 flex items-center justify-between gap-3 transition ${
              entry.isBust
                ? 'bg-[#FEE2E2] border-[#DC2626]'
                : breakdown.isFlip7
                  ? 'bg-[#FACC15] border-[#A16207]'
                  : 'bg-white border-[#115E59]'
            }`}
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                {breakdown.isFlip7 && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase bg-[#713F12] text-[#FEF08A] px-2 py-0.5 rounded-full animate-flip7-pulse">
                    <Sparkles className="w-3 h-3" />
                    Flip 7! +15
                  </span>
                )}
                <span
                  className={`text-[11px] font-bold ${
                    entry.isBust
                      ? 'text-[#B91C1C]'
                      : breakdown.isFlip7
                        ? 'text-[#713F12]'
                        : 'text-[#0F766E]'
                  }`}
                >
                  {t.cardPicker.numberCardsCount(
                    entry.numberCards.length,
                    FLIP7_CARD_COUNT
                  )}
                </span>
              </div>
              <p
                className={`text-xs font-extrabold truncate mt-0.5 tabular-nums ${
                  entry.isBust
                    ? 'text-[#991B1B]'
                    : breakdown.isFlip7
                      ? 'text-[#713F12]'
                      : 'text-[#134E4A]/75'
                }`}
              >
                {breakdown.formula}
              </p>
            </div>
            <div
              className={`text-4xl font-black tabular-nums leading-none ${
                entry.isBust
                  ? 'text-[#B91C1C]'
                  : breakdown.isFlip7
                    ? 'text-[#713F12]'
                    : 'text-[#0D9488]'
              }`}
            >
              {entry.isBust ? '0' : `+${breakdown.total}`}
            </div>
          </div>
        </div>

        {/* Scrollable Card Area */}
        <div className="px-4 pb-3 overflow-y-auto flex-1 flex flex-col gap-3.5">
          {/* Number Cards 0-12 */}
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#0F766E] mb-1.5">
              {t.cardPicker.numberCardsHeading}
            </p>
            <div
              className={`grid grid-cols-5 gap-2 transition-opacity ${
                entry.isBust ? 'opacity-45' : 'opacity-100'
              }`}
            >
              {NUMBER_CARDS.map((num) => {
                const selected = entry.numberCards.includes(num);
                const disabled = !selected && atFlip7Limit && !entry.isBust;
                return (
                  <FlipCardButton
                    key={num}
                    value={num}
                    selected={selected}
                    disabled={disabled}
                    onClick={() => toggleNumberCard(num)}
                  />
                );
              })}

              {/* Bust Toggle placed right inside the 5x3 grid to keep layout super compact */}
              <button
                type="button"
                onClick={toggleBust}
                className={`col-span-2 h-[4.25rem] rounded-xl border-2 font-black text-sm flex items-center justify-center gap-1.5 transition active:translate-y-0.5 ${
                  entry.isBust
                    ? 'bg-[#DC2626] text-white border-[#991B1B] shadow-[0_3px_0_#7F1D1D]'
                    : 'bg-[#FFF1F2] text-[#BE123C] border-[#FB7185] hover:bg-[#FFE4E6]'
                }`}
              >
                <Skull className="w-4 h-4" />
                {t.cardPicker.bustLabel}
              </button>
            </div>
          </div>

          {/* Modifier Cards */}
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#0F766E] mb-1.5">
              {t.cardPicker.modifiersHeading}
            </p>
            <div
              className={`grid grid-cols-6 gap-1.5 transition-opacity ${
                entry.isBust ? 'opacity-45' : 'opacity-100'
              }`}
            >
              <button
                type="button"
                onClick={toggleX2}
                className={`h-12 rounded-xl border-2 font-black text-base transition active:translate-y-0.5 ${
                  entry.hasX2
                    ? 'bg-[#F97316] text-white border-[#9A3412] shadow-[0_2px_0_#9A3412]'
                    : 'bg-[#FFEDD5] text-[#C2410C] border-[#F97316]/60'
                }`}
              >
                ×2
              </button>
              {PLUS_MODIFIERS.map((mod) => {
                const selected = entry.plusModifiers.includes(mod);
                return (
                  <button
                    key={mod}
                    type="button"
                    onClick={() => togglePlusModifier(mod)}
                    className={`h-12 rounded-xl border-2 font-black text-sm tabular-nums transition active:translate-y-0.5 ${
                      selected
                        ? 'bg-[#EAB308] text-[#713F12] border-[#A16207] shadow-[0_2px_0_#A16207]'
                        : 'bg-[#FEF9C3] text-[#854D0E] border-[#EAB308]/60'
                    }`}
                  >
                    +{mod}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sticky Footer Actions */}
        <div className="px-4 pt-2.5 safe-pb border-t-2 border-[#115E59]/15 bg-[#FFF8EB] flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            aria-label={t.cardPicker.resetAria}
            className="h-13 px-4 rounded-2xl bg-white border-2 border-[#115E59]/40 text-[#0F766E] font-extrabold flex items-center justify-center gap-1.5 active:translate-y-0.5 transition"
          >
            <RotateCcw className="w-4 h-4" />
            <span className="text-sm">{t.common.reset}</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            className={`flex-1 h-13 rounded-2xl border-2 font-black text-base flex items-center justify-center gap-2 transition ${
              entry.isBust
                ? 'bg-[#DC2626] text-white border-[#991B1B] shadow-[0_3px_0_#7F1D1D] active:translate-y-0.5'
                : 'bg-[#0D9488] text-white border-[#115E59] retro-shadow retro-press'
            }`}
          >
            <Check className="w-5 h-5" />
            {entry.isBust
              ? t.cardPicker.saveBust
              : t.cardPicker.savePoints(breakdown.total)}
          </button>
        </div>
      </div>
    </div>
  );
}
