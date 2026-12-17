import { useEffect, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { CanteenAuditTab } from './components/CanteenAuditTab';
import { Header } from './components/Header';
import { PlansTab } from './components/PlansTab';
import { ScanTab } from './components/ScanTab';
import { AppTab, AuditLogEntry, HealthProfileId, ScanAnalysis, ScanSource } from './types';
import {
  clearAuditLogStorage,
  loadAuditLog,
  loadHealthProfiles,
  saveAuditLog,
  saveHealthProfiles,
} from './utils/storage';

function formatCurrentTimeLabel(): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date());
  } catch {
    return 'Just now';
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('scan');
  const [offlineDemoMode, setOfflineDemoMode] = useState<boolean>(false);
  const [activeProfiles, setActiveProfiles] = useState<HealthProfileId[]>(() =>
    loadHealthProfiles(),
  );
  const [auditLog, setAuditLog] = useState<AuditLogEntry[]>(() => loadAuditLog());
  const [latestResult, setLatestResult] = useState<{
    analysis: ScanAnalysis;
    source: ScanSource;
    scannedAtLabel: string;
  } | null>(null);

  useEffect(() => {
    saveHealthProfiles(activeProfiles);
  }, [activeProfiles]);

  useEffect(() => {
    saveAuditLog(auditLog);
  }, [auditLog]);

  const handleToggleProfile = (id: HealthProfileId) => {
    setActiveProfiles((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleScanComplete = (analysis: ScanAnalysis, source: ScanSource) => {
    const nowIso = new Date().toISOString();
    const newEntry: AuditLogEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: nowIso,
      source,
      analysis,
      profilesActive: activeProfiles,
    };

    setLatestResult({
      analysis,
      source,
      scannedAtLabel: formatCurrentTimeLabel(),
    });
    setAuditLog((prev) => [newEntry, ...prev]);
  };

  const handleClearLog = () => {
    clearAuditLogStorage();
    setAuditLog([]);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        offlineDemoMode={offlineDemoMode}
        onToggleOfflineDemo={() => setOfflineDemoMode((prev) => !prev)}
      />

      <main className="mx-auto max-w-6xl px-4 pt-6 pb-24 sm:px-6 md:pb-12">
        {activeTab === 'scan' && (
          <ScanTab
            activeProfiles={activeProfiles}
            onToggleProfile={handleToggleProfile}
            offlineDemoMode={offlineDemoMode}
            onEnableOfflineDemo={() => setOfflineDemoMode(true)}
            latestResult={latestResult}
            onScanComplete={handleScanComplete}
          />
        )}

        {activeTab === 'audit' && (
          <CanteenAuditTab
            entries={auditLog}
            onClearLog={handleClearLog}
            onGoToScan={() => setActiveTab('scan')}
          />
        )}

        {activeTab === 'plans' && <PlansTab />}
      </main>

      <BottomNav
        activeTab={activeTab}
        onTabChange={setActiveTab}
        auditCount={auditLog.length}
      />
    </div>
  );
}
