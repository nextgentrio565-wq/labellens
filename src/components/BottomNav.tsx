import { ClipboardCheck, Layers, ScanLine } from 'lucide-react';
import { AppTab } from '../types';

interface BottomNavProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  auditCount: number;
}

export function BottomNav({ activeTab, onTabChange, auditCount }: BottomNavProps) {
  const tabs: { id: AppTab; label: string; icon: typeof ScanLine }[] = [
    { id: 'scan', label: 'Scan', icon: ScanLine },
    { id: 'audit', label: 'Canteen Audit', icon: ClipboardCheck },
    { id: 'plans', label: 'SaaS Plans', icon: Layers },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed right-0 bottom-0 left-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden"
    >
      <div className="grid h-14 grid-cols-3">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`relative flex min-h-[44px] flex-col items-center justify-center gap-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-emerald-700 ${
                isActive ? 'text-emerald-800' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <div className="relative">
                <Icon className="h-5 w-5" aria-hidden="true" />
                {tab.id === 'audit' && auditCount > 0 && (
                  <span className="absolute -top-1 -right-2.5 font-mono text-[10px] font-semibold tabular-nums text-emerald-700">
                    {auditCount}
                  </span>
                )}
              </div>
              <span className="whitespace-nowrap text-[11px] font-semibold tracking-tight">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
