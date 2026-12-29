import { BookOpen, ExternalLink, Layers, Sparkles, X } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';

interface RulesModalProps {
  onClose: () => void;
}

const OFFICIAL_RULES_URL = {
  de: 'https://fragkosmos.zendesk.com/hc/article_attachments/19199219012508',
  en: 'https://cdn.shopify.com/s/files/1/0611/3958/3198/files/25_FLIP_7_TB_RULES_C_Rev_9_2_25_ND.pdf?v=1756935535',
} as const;

export function RulesModal({ onClose }: RulesModalProps) {
  const { locale, t } = useI18n();
  const externalUrl = OFFICIAL_RULES_URL[locale];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#134E4A]/55 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.rules.title}
        className="w-full max-w-lg bg-[#FFF8EB] rounded-t-3xl sm:rounded-3xl border-2 border-[#115E59] animate-sheet-up max-h-[85dvh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 py-3.5 bg-white border-b-2 border-[#115E59]/15 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-[#CCFBF1] border-2 border-[#0D9488] flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-[#0F766E]" />
            </span>
            <div>
              <h2 className="font-black text-lg text-[#134E4A] leading-tight">
                {t.rules.title}
              </h2>
              <p className="text-[11px] font-bold text-[#0F766E]">
                {t.rules.subtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="w-9 h-9 rounded-xl bg-[#FFF8EB] border-2 border-[#115E59]/25 flex items-center justify-center shrink-0"
          >
            <X className="w-5 h-5 text-[#134E4A]" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 overflow-auto flex-1 safe-pb flex flex-col gap-3">
          {/* Goal */}
          <section className="bg-white rounded-2xl border-2 border-[#115E59]/25 p-3.5">
            <h3 className="font-black text-sm text-[#134E4A] mb-1">
              {t.rules.goalTitle}
            </h3>
            <p className="text-xs font-semibold text-[#0F766E] leading-relaxed">
              {t.rules.goalBody}
            </p>
            <p className="mt-2 text-[11px] font-extrabold text-[#9A3412] bg-[#FFEDD5] border border-[#FB923C]/60 rounded-xl px-2.5 py-1.5 inline-flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 shrink-0" />
              {t.rules.twoDecksNote}
            </p>
          </section>

          {/* Round Flow */}
          <section className="bg-white rounded-2xl border-2 border-[#115E59]/25 p-3.5">
            <h3 className="font-black text-sm text-[#134E4A] mb-1.5">
              {t.rules.turnTitle}
            </h3>
            <ol className="flex flex-col gap-1.5 text-xs font-semibold text-[#0F766E] leading-relaxed list-decimal list-inside">
              {t.rules.turnSteps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </section>

          {/* Cards */}
          <section className="bg-white rounded-2xl border-2 border-[#115E59]/25 p-3.5">
            <h3 className="font-black text-sm text-[#134E4A] mb-1.5">
              {t.rules.cardsTitle}
            </h3>
            <ul className="flex flex-col gap-1.5 text-xs font-semibold text-[#0F766E] leading-relaxed list-disc list-inside">
              <li>{t.rules.cardsNumber}</li>
              <li>{t.rules.cardsModifier}</li>
              <li>{t.rules.cardsAction}</li>
            </ul>
          </section>

          {/* Scoring Order */}
          <section className="bg-[#FEFCE8] rounded-2xl border-2 border-[#CA8A04]/60 p-3.5">
            <h3 className="font-black text-sm text-[#713F12] mb-1 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#CA8A04]" />
              {t.rules.scoringTitle}
            </h3>
            <p className="text-xs font-black text-[#854D0E] tabular-nums">
              {t.rules.scoringFormula}
            </p>
            <p className="mt-1 text-[11px] font-bold text-[#854D0E]/85">
              {t.rules.scoringNote}
            </p>
          </section>

          {/* External Official Publisher Link */}
          <section className="bg-white rounded-2xl border-2 border-[#115E59]/25 p-3.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h3 className="font-black text-sm text-[#134E4A] leading-tight">
                {t.rules.officialLinkTitle}
              </h3>
              <p className="text-[11px] font-semibold text-[#0F766E]/80 mt-0.5">
                {t.rules.officialLinkHint}
              </p>
            </div>
            <a
              href={externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 h-9 px-3 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white border-2 border-[#115E59] retro-shadow-sm text-xs font-extrabold inline-flex items-center gap-1.5 active:translate-y-0.5 transition"
            >
              <span>{t.rules.officialLinkCta}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </section>
        </div>
      </div>
    </div>
  );
}
