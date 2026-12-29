import { Check } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';

const CARD_THEMES: Record<
  number,
  { bg: string; tint: string; ink: string; selectedInk?: string }
> = {
  // Exact hues sampled from the physical Flip 7 deck (DE/Kosmos edition)
  0: { bg: '#D62872', tint: '#FCE7F3', ink: '#9D174D' }, // Magenta / Pink
  1: { bg: '#9B868C', tint: '#F3EFF0', ink: '#5E4D52' }, // Warm Taupe / Mauve
  2: {
    bg: '#B8CC2A',
    tint: '#F7FAD9',
    ink: '#5E6B0A',
    selectedInk: '#2F3605',
  }, // Chartreuse / Lime-Yellow
  3: { bg: '#D13D5D', tint: '#FDE8ED', ink: '#9A1E3A' }, // Berry Red-Pink
  4: { bg: '#3AA7B3', tint: '#E3F5F7', ink: '#1D6F78' }, // Turquoise / Cyan
  5: { bg: '#49A347', tint: '#E6F6E6', ink: '#286B27' }, // Leaf Green
  6: { bg: '#933491', tint: '#F6E6F6', ink: '#641D63' }, // Purple / Plum
  7: { bg: '#B35C6D', tint: '#F7E8EB', ink: '#7A3240' }, // Dusty Rose
  8: {
    bg: '#8CC15C',
    tint: '#EEF7E5',
    ink: '#466E22',
    selectedInk: '#1F360B',
  }, // Light Spring Green
  9: { bg: '#E87E2C', tint: '#FDEFE3', ink: '#A64D0F' }, // Orange
  10: { bg: '#C9242E', tint: '#FDE7E8', ink: '#8E151C' }, // Red
  11: { bg: '#5D8ED6', tint: '#E8F0FC', ink: '#2F5CA0' }, // Cornflower Blue
  12: { bg: '#6E626A', tint: '#EFECEE', ink: '#463D43' }, // Warm Charcoal / Slate
};

interface FlipCardButtonProps {
  value: number;
  selected: boolean;
  disabled?: boolean;
  onClick: () => void;
}

export function FlipCardButton({
  value,
  selected,
  disabled = false,
  onClick,
}: FlipCardButtonProps) {
  const { t } = useI18n();
  const theme = CARD_THEMES[value] ?? CARD_THEMES[4];
  const selectedTextColor = theme.selectedInk ?? '#FFFFFF';
  const useLightText = selectedTextColor === '#FFFFFF';

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-pressed={selected}
      aria-label={t.cardPicker.cardAria(value)}
      className={`relative h-[4.25rem] rounded-xl p-[3px] border-2 transition select-none active:translate-y-0.5 ${
        selected
          ? 'bg-[#FFFDF7] border-[#115E59] shadow-[0_3px_0_#115E59] -translate-y-0.5 ring-2 ring-[#FACC15]'
          : disabled
            ? 'bg-[#F3F4F6] border-[#D1D5DB] opacity-40 cursor-not-allowed'
            : 'bg-[#FFFDF7] border-[#115E59]/35 shadow-[0_2px_0_rgba(17,94,89,0.2)] hover:border-[#0D9488]'
      }`}
    >
      {/* Inner printed card face */}
      <div
        className="relative w-full h-full rounded-[7px] flex items-center justify-center overflow-hidden"
        style={{
          backgroundColor: selected ? theme.bg : theme.tint,
          backgroundImage: selected
            ? 'repeating-linear-gradient(-35deg, rgba(255,255,255,0.12) 0px, rgba(255,255,255,0.12) 4px, transparent 4px, transparent 9px)'
            : 'none',
        }}
      >
        {/* Top-left corner index */}
        <span
          className="absolute top-[2px] left-[4px] text-[9px] font-black leading-none tabular-nums"
          style={{ color: selected ? selectedTextColor : theme.ink }}
        >
          {value}
        </span>

        {/* Center retro numeral */}
        <span
          className="text-2xl font-black leading-none tabular-nums"
          style={{
            color: selected ? selectedTextColor : theme.ink,
            textShadow:
              selected && useLightText ? '0 1.5px 0 rgba(0,0,0,0.28)' : 'none',
          }}
        >
          {value}
        </span>

        {/* Bottom-right corner index */}
        <span
          className="absolute bottom-[2px] right-[4px] text-[9px] font-black leading-none tabular-nums rotate-180"
          style={{ color: selected ? selectedTextColor : theme.ink }}
        >
          {value}
        </span>
      </div>

      {/* Selected checkmark badge */}
      {selected && (
        <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#FACC15] border-2 border-[#115E59] flex items-center justify-center shadow-xs">
          <Check className="w-3 h-3 text-[#115E59] stroke-[3.5]" />
        </span>
      )}
    </button>
  );
}
