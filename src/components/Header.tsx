import { ScanLine } from 'lucide-react';
import { AppTab } from '../types';

interface HeaderProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  offlineDemoMode: boolean;
  onToggleOfflineDemo: () => void;
}

const NAV_ITEMS: { id: AppTab; label: string }[] = [
  { id: 'scan', label: 'Scan' },
  { id: 'audit', label: 'Canteen Audit' },
  { id: 'plans', label: 'SaaS Plans' },
];

export function Header({
  activeTab,
  onTabChange,
  offlineDemoMode,
  onToggleOfflineDemo,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 h-14 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <button
          type="button"
          onClick={() => onTabChange('scan')}
          className="flex min-h-[44px] shrink-0 items-center gap-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
            <ScanLine className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="whitespace-nowrap text-lg font-bold tracking-tight text-slate-900">
            LabelLens
          </span>
        </button>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`relative min-h-[44px] whitespace-nowrap shrink-0 px-1 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
                  isActive
                    ? 'text-slate-900'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute right-0 bottom-0 left-0 h-0.5 rounded-full bg-emerald-700"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          role="switch"
          aria-checked={offlineDemoMode}
          onClick={onToggleOfflineDemo}
          className="flex min-h-[44px] shrink-0 items-center gap-2.5 rounded-xl px-2 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
        >
          <span className="whitespace-nowrap">Offline Demo Mode</span>
          <span
            aria-hidden="true"
            className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-200 ${
              offlineDemoMode ? 'bg-emerald-700' : 'bg-slate-300'
            }`}
          >
            <span
              className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                offlineDemoMode ? 'translate-x-4.5' : 'translate-x-1'
              }`}
            />
          </span>
        </button>
      </div>
    </header>
  );
}
