import { useState } from 'react';
import { Check, CheckCircle2 } from 'lucide-react';
import { SAAS_PLANS } from '../data/presets';

export function PlansTab() {
  const [selectedPlanId, setSelectedPlanId] = useState<string>('free-family');
  const selectedPlan = SAAS_PLANS.find((p) => p.id === selectedPlanId) ?? SAAS_PLANS[0];

  return (
    <div className="space-y-6">
      <div className="max-w-2xl">
        <h1 className="text-balance text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Family &amp; School Canteen Audit Plans
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
          Built to run privately on personal phones for families or scale across school canteen
          committees for periodic FSSAI compliance checks.
        </p>
      </div>

      {/* 3-Card Comparison Grid */}
      <div className="grid gap-5 md:grid-cols-3">
        {SAAS_PLANS.map((plan) => {
          const isSelected = selectedPlanId === plan.id;
          return (
            <section
              key={plan.id}
              className={`flex flex-col justify-between rounded-2xl border bg-white p-6 shadow-sm transition-all ${
                plan.highlighted
                  ? 'border-emerald-700 ring-1 ring-emerald-700/15'
                  : 'border-slate-200'
              }`}
            >
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="text-lg font-bold text-slate-900">{plan.name}</h2>
                  {plan.highlighted && (
                    <span className="text-xs font-semibold text-emerald-700">
                      Popular for Families
                    </span>
                  )}
                </div>

                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="font-mono text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
                    {plan.price}
                  </span>
                  <span className="text-sm text-slate-500">{plan.cadence}</span>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-slate-600">{plan.audience}</p>

                <ul className="mt-6 space-y-3 border-t border-slate-100 pt-5">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                        aria-hidden="true"
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPlanId(plan.id)}
                className={`mt-7 flex min-h-[44px] w-full items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
                  isSelected
                    ? 'bg-emerald-700 text-white'
                    : plan.highlighted
                      ? 'bg-slate-900 text-white hover:bg-slate-800'
                      : 'border border-slate-200 bg-slate-50 text-slate-900 hover:bg-slate-100'
                }`}
              >
                {isSelected ? 'Selected Plan' : plan.ctaLabel}
              </button>
            </section>
          );
        })}
      </div>

      {/* Interactive Selection Summary */}
      <div
        role="status"
        aria-live="polite"
        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm text-slate-700 shadow-sm"
      >
        <div className="flex items-center gap-2.5">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
          <span>
            <strong className="font-semibold text-slate-900">{selectedPlan.name}</strong> ({selectedPlan.price}{' '}
            {selectedPlan.cadence}) previewed — this exhibition prototype runs 100% locally in
            your browser with zero sign-up required.
          </span>
        </div>
      </div>
    </div>
  );
}
