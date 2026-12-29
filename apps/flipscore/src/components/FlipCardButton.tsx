import { Check } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';

const CARD_THEMES: Record<number, { bg: string; tint: string; ink: string }> = {
  0: { bg: '#475569', tint: '#F1F5F9', ink: '#334155' },
  1: { bg: '#0284C7', tint: '#E0F2FE', ink: '#0369A1' },
  2: { bg: '#16A34A', tint: '#DCFCE7', ink: '#15803D' },
  3: { bg: '#0D9488', tint: '#CCFBF1', ink: '#0F766E' },
  4: { bg: '#EA580C', tint: '#FFEDD5', ink: '#C2410C' },
  5: { bg: '#E11D48', tint: '#FFE4E6', ink: '#BE123C' },
  6: { bg: '#9333EA', tint: '#F3E8FF', ink: '#7E22CE' },
  7: { bg: '#EAB308', tint: '#FEF9C3', ink: '#854D0E' },
  8: { bg: '#0891B2', tint: '#CFFAFE', ink: '#0E7490' },
  9: { bg: '#059669', tint: '#D1FAE5', ink: '#047857' },
  10: { bg: '#4F46E5', tint: '#E0E7FF', ink: '#4338CA' },
  11: { bg: '#DB2777', tint: '#FCE7F3', ink: '#BE185D' },
  12: { bg: '#DC2626', tint: '#FEE2E2', ink: '#B91C1C' },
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
  const theme = CARD_THEMES[value] ?? CARD_THEMES[3];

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
          style={{ color: selected ? '#FFFFFF' : theme.ink }}
        >
          {value}
        </span>

        {/* Center retro numeral */}
        <span
          className="text-2xl font-black leading-none tabular-nums"
          style={{
            color: selected ? '#FFFFFF' : theme.ink,
            textShadow: selected ? '0 1.5px 0 rgba(0,0,0,0.28)' : 'none',
          }}
        >
          {value}
        </span>

        {/* Bottom-right corner index */}
        <span
          className="absolute bottom-[2px] right-[4px] text-[9px] font-black leading-none tabular-nums rotate-180"
          style={{ color: selected ? '#FFFFFF' : theme.ink }}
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
