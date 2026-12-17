import { useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Languages,
  ShieldAlert,
} from 'lucide-react';
import { IngredientSeverity, ScanAnalysis, ScanSource, VerdictLevel } from '../types';

interface VerdictCardProps {
  analysis: ScanAnalysis;
  source: ScanSource;
  scannedAtLabel?: string;
}

const VERDICT_CONFIG: Record<
  VerdictLevel,
  {
    label: string;
    rangeLabel: string;
    surfaceClass: string;
    scoreClass: string;
    badgeTextClass: string;
    icon: typeof CheckCircle2;
  }
> = {
  GREEN: {
    label: 'Safe Choice',
    rangeLabel: 'Score 75–100',
    surfaceClass: 'bg-emerald-50/75 border-emerald-200',
    scoreClass: 'bg-emerald-700 text-white',
    badgeTextClass: 'text-emerald-900',
    icon: CheckCircle2,
  },
  YELLOW: {
    label: 'Moderate / Limit',
    rangeLabel: 'Score 45–74',
    surfaceClass: 'bg-amber-50/75 border-amber-200',
    scoreClass: 'bg-amber-600 text-white',
    badgeTextClass: 'text-amber-950',
    icon: AlertTriangle,
  },
  RED: {
    label: 'Avoid / High Risk',
    rangeLabel: 'Score 0–44',
    surfaceClass: 'bg-rose-50/75 border-rose-200',
    scoreClass: 'bg-rose-700 text-white',
    badgeTextClass: 'text-rose-950',
    icon: AlertOctagon,
  },
};

const SEVERITY_LABEL: Record<IngredientSeverity, { text: string; className: string }> = {
  high: { text: 'High Risk', className: 'text-rose-700 font-semibold' },
  medium: { text: 'Moderate', className: 'text-amber-700 font-semibold' },
  low: { text: 'Low', className: 'text-slate-600 font-medium' },
};

export function VerdictCard({ analysis, source, scannedAtLabel }: VerdictCardProps) {
  const [language, setLanguage] = useState<'en' | 'hi'>('en');
  const config = VERDICT_CONFIG[analysis.verdict];
  const VerdictIcon = config.icon;

  return (
    <section
      aria-live="polite"
      className="animate-card-enter overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      {/* Traffic-Light Header Band */}
      <div className={`border-b p-5 sm:p-6 ${config.surfaceClass}`}>
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600">
              <span className={`inline-flex items-center gap-1.5 font-semibold ${config.badgeTextClass}`}>
                <VerdictIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{config.label}</span>
              </span>
              <span aria-hidden="true">·</span>
              <span>{source} Scan</span>
              {scannedAtLabel && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{scannedAtLabel}</span>
                </>
              )}
            </div>

            <h2 className="mt-2 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              {analysis.product_guess}
            </h2>
            <p className="mt-1 text-xs text-slate-600">{config.rangeLabel}</p>
          </div>

          <div className="flex shrink-0 flex-col items-center">
            <div
              className={`flex h-16 w-16 flex-col items-center justify-center rounded-2xl shadow-sm ${config.scoreClass}`}
            >
              <span className="font-mono text-2xl font-bold leading-none tabular-nums">
                {analysis.score}
              </span>
              <span className="mt-0.5 text-[10px] font-medium opacity-90">/ 100</span>
            </div>
          </div>
        </div>
      </div>

      {/* FSSAI Top-3 Ingredient Alert */}
      {analysis.top_3_warning && (
        <div
          role="alert"
          className="border-b border-rose-200 bg-rose-50 px-5 py-4 sm:px-6"
        >
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-700" aria-hidden="true" />
            <div>
              <p className="text-xs font-bold tracking-wide text-rose-900">
                FSSAI Descending-Weight Top-3 Alert
              </p>
              <p className="mt-1 text-sm leading-relaxed text-rose-900">
                {analysis.top_3_warning}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Bilingual EN / हिन्दी Summary */}
      <div className="p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Languages className="h-4 w-4 text-slate-500" aria-hidden="true" />
            <span>Nutrition Verdict Summary</span>
          </div>

          <div
            role="group"
            aria-label="Summary language"
            className="inline-flex shrink-0 rounded-xl bg-slate-100 p-1"
          >
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`min-h-[36px] min-w-[48px] whitespace-nowrap rounded-lg px-3 text-xs font-semibold transition-colors ${
                language === 'en'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage('hi')}
              className={`min-h-[36px] min-w-[56px] whitespace-nowrap rounded-lg px-3 text-xs font-semibold transition-colors ${
                language === 'hi'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              हिन्दी
            </button>
          </div>
        </div>

        <p
          lang={language}
          className="mt-3 text-[15px] leading-relaxed text-slate-700"
        >
          {language === 'en' ? analysis.summary_en : analysis.summary_hi}
        </p>

        {/* Flagged Ingredients & INS Additives */}
        <div className="mt-6 border-t border-slate-100 pt-5">
          <h3 className="text-sm font-semibold text-slate-900">
            Flagged Ingredients &amp; INS Additives
          </h3>

          {analysis.flagged_ingredients.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">
              No high-concern ingredients or synthetic INS additives flagged for your active profile.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-slate-100">
              {analysis.flagged_ingredients.map((item, idx) => {
                const sev = SEVERITY_LABEL[item.severity] || SEVERITY_LABEL.medium;
                return (
                  <li key={`${item.name}-${idx}`} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-sm font-semibold text-slate-900">
                        {item.name}
                      </span>
                      <span className={`shrink-0 whitespace-nowrap text-xs ${sev.className}`}>
                        {sev.text}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {item.reason}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Allergens Detected */}
        <div className="mt-6 border-t border-slate-100 pt-5">
          <h3 className="text-sm font-semibold text-slate-900">Allergens Detected</h3>
          {analysis.allergens_detected.length === 0 ? (
            <p className="mt-1.5 text-sm text-slate-500">
              No common nut, dairy, gluten, or soy allergens detected on the visible label.
            </p>
          ) : (
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm font-medium text-rose-800">
              {analysis.allergens_detected.map((allergen, idx) => (
                <span key={allergen} className="inline-flex items-center gap-2">
                  {idx > 0 && (
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                  )}
                  <span className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-900">
                    {allergen}
                  </span>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
