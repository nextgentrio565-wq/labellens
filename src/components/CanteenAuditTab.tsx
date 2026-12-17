import { useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Trash2,
} from 'lucide-react';
import { AuditLogEntry } from '../types';
import { VerdictCard } from './VerdictCard';

interface CanteenAuditTabProps {
  entries: AuditLogEntry[];
  onClearLog: () => void;
  onGoToScan: () => void;
}

function formatScanTime(isoTimestamp: string): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: 'short',
    }).format(new Date(isoTimestamp));
  } catch {
    return 'Just now';
  }
}

export function CanteenAuditTab({
  entries,
  onClearLog,
  onGoToScan,
}: CanteenAuditTabProps) {
  const [confirmClear, setConfirmClear] = useState(false);
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);

  const greenCount = entries.filter((e) => e.analysis.verdict === 'GREEN').length;
  const yellowCount = entries.filter((e) => e.analysis.verdict === 'YELLOW').length;
  const redCount = entries.filter((e) => e.analysis.verdict === 'RED').length;
  const totalCount = entries.length;

  const complianceScore =
    totalCount > 0
      ? Math.round(((greenCount + 0.5 * yellowCount) / totalCount) * 100)
      : 0;

  const selectedEntry =
    entries.find((e) => e.id === selectedEntryId) ?? entries[0] ?? null;

  const complianceBarColor =
    totalCount === 0
      ? 'bg-slate-300'
      : complianceScore >= 75
        ? 'bg-emerald-700'
        : complianceScore >= 45
          ? 'bg-amber-500'
          : 'bg-rose-600';

  return (
    <div className="space-y-6">
      {/* Header & Clear Log Control */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-balance text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            School Canteen Compliance Audit
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Live session tally stored locally in your browser from completed scans.
          </p>
        </div>

        {totalCount > 0 && (
          <div className="flex items-center gap-2">
            {confirmClear ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onClearLog();
                    setConfirmClear(false);
                    setSelectedEntryId(null);
                  }}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-rose-700 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-800"
                >
                  Confirm Clear
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-800"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>Clear Log</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Compliance Score + 3 Stat Tiles */}
      <div className="grid gap-4 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5">
          <p className="text-xs font-semibold text-slate-500">
            School Canteen Compliance Score
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-4xl font-bold tracking-tight text-slate-900 tabular-nums">
              {totalCount > 0 ? `${complianceScore}%` : '—'}
            </span>
            <span className="text-xs text-slate-500 tabular-nums">
              across {totalCount} {totalCount === 1 ? 'item' : 'items'}
            </span>
          </div>

          <div
            className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
            role="progressbar"
            aria-valuenow={complianceScore}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="School Canteen Compliance Score"
          >
            <div
              className={`h-full rounded-full transition-all duration-300 ${complianceBarColor}`}
              style={{ width: `${totalCount > 0 ? complianceScore : 0}%` }}
            />
          </div>

          <p className="mt-3 text-xs text-slate-500">
            Calculated as round(((Green + 0.5 × Yellow) / Total) × 100).
          </p>
        </section>

        <div className="grid grid-cols-3 gap-3 lg:col-span-7">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 shadow-sm">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-900">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Green</span>
            </div>
            <p className="mt-3 font-mono text-3xl font-bold text-emerald-950 tabular-nums">
              {greenCount}
            </p>
            <p className="mt-1 text-xs text-emerald-800">Safe Choice</p>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 shadow-sm">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-900">
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Yellow</span>
            </div>
            <p className="mt-3 font-mono text-3xl font-bold text-amber-950 tabular-nums">
              {yellowCount}
            </p>
            <p className="mt-1 text-xs text-amber-800">Moderate</p>
          </div>

          <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4 shadow-sm">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-900">
              <AlertOctagon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Red</span>
            </div>
            <p className="mt-3 font-mono text-3xl font-bold text-rose-950 tabular-nums">
              {redCount}
            </p>
            <p className="mt-1 text-xs text-rose-800">Avoid</p>
          </div>
        </div>
      </div>

      {/* Audit Log + Inspector */}
      {totalCount === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
            <ClipboardCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-base font-bold text-slate-900">
            No Canteen Items Audited Yet
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
            Scan a packaged snack photo or tap an Offline Demo preset on the Scan tab to start
            building your canteen compliance log.
          </p>
          <button
            type="button"
            onClick={onGoToScan}
            className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Go to Scanner
          </button>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          {/* Scrollable Audit Log List */}
          <section
            aria-labelledby="audit-log-heading"
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-5"
          >
            <div className="border-b border-slate-100 px-4 py-3.5 sm:px-5">
              <h2 id="audit-log-heading" className="text-sm font-semibold text-slate-900">
                Scanned Items Log
              </h2>
            </div>

            <ul className="max-h-[460px] divide-y divide-slate-100 overflow-y-auto">
              {entries.map((entry) => {
                const isSelected = selectedEntry?.id === entry.id;
                const verdictStyle =
                  entry.analysis.verdict === 'GREEN'
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : entry.analysis.verdict === 'YELLOW'
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-rose-50 text-rose-800 border-rose-200';

                return (
                  <li key={entry.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedEntryId(entry.id)}
                      className={`flex min-h-[64px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors sm:px-5 ${
                        isSelected ? 'bg-slate-50' : 'hover:bg-slate-50/70'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {entry.analysis.product_guess}
                        </p>
                        <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                          <span className="tabular-nums">{formatScanTime(entry.timestamp)}</span>
                          <span aria-hidden="true">·</span>
                          <span>{entry.source}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {entry.analysis.score}/100
                          </span>
                        </div>
                      </div>

                      <span
                        className={`shrink-0 whitespace-nowrap rounded-lg border px-2.5 py-1 text-xs font-bold ${verdictStyle}`}
                      >
                        {entry.analysis.verdict}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Selected Audit Item Full Verdict */}
          <div className="lg:col-span-7">
            {selectedEntry && (
              <VerdictCard
                analysis={selectedEntry.analysis}
                source={selectedEntry.source}
                scannedAtLabel={formatScanTime(selectedEntry.timestamp)}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
