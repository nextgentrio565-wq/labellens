import { ChangeEvent, DragEvent, useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  Check,
  ImagePlus,
  Loader2,
  ScanSearch,
  Sparkles,
  WifiOff,
} from 'lucide-react';
import { DemoPreset, HEALTH_PROFILES, OFFLINE_DEMO_PRESETS } from '../data/presets';
import { HealthProfileId, ScanAnalysis, ScanSource } from '../types';
import {
  CompressedImageResult,
  compressFoodLabelImage,
} from '../utils/imageCompression';
import { VerdictCard } from './VerdictCard';

interface ScanTabProps {
  activeProfiles: HealthProfileId[];
  onToggleProfile: (id: HealthProfileId) => void;
  offlineDemoMode: boolean;
  onEnableOfflineDemo: () => void;
  latestResult: {
    analysis: ScanAnalysis;
    source: ScanSource;
    scannedAtLabel: string;
  } | null;
  onScanComplete: (analysis: ScanAnalysis, source: ScanSource) => void;
}

export function ScanTab({
  activeProfiles,
  onToggleProfile,
  offlineDemoMode,
  onEnableOfflineDemo,
  latestResult,
  onScanComplete,
}: ScanTabProps) {
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const [compressedPreview, setCompressedPreview] =
    useState<CompressedImageResult | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [activePresetId, setActivePresetId] = useState<string | null>(null);

  const scrollToResult = () => {
    window.setTimeout(() => {
      resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 80);
  };

  const processFile = async (file: File) => {
    setScanError(null);
    setActivePresetId(null);
    setIsScanning(true);

    try {
      const compressed = await compressFoodLabelImage(file);
      setCompressedPreview(compressed);

      const profileLabels = HEALTH_PROFILES.filter((p) =>
        activeProfiles.includes(p.id),
      ).map((p) => p.label);

      const response = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: compressed.base64,
          mimeType: compressed.mimeType,
          profiles: profileLabels,
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload?.error || 'Could not analyze this label image.');
      }

      onScanComplete(payload as ScanAnalysis, 'Live');
      scrollToResult();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to scan label. Please try again or switch to Offline Demo Mode.';
      setScanError(message);
    } finally {
      setIsScanning(false);
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) {
      void processFile(file);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      void processFile(file);
    } else if (file) {
      setScanError('Please select a valid photo or image file (JPEG, PNG, or WebP).');
    }
  };

  const handleSelectPreset = (preset: DemoPreset) => {
    setScanError(null);
    setActivePresetId(preset.id);
    onScanComplete(preset.analysis, 'Demo');
    scrollToResult();
  };

  return (
    <div className="lg:grid lg:grid-cols-12 lg:items-start lg:gap-8">
      {/* Left Column: Health Profile & Scanner / Demo Controls */}
      <div className="space-y-6 lg:col-span-5">
        {/* Intro */}
        <div>
          <h1 className="text-balance text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Instant Packaged Food &amp; Canteen Label Audit
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
            Detects FSSAI descending-weight Top-3 sugar, palm oil, and maida traps alongside
            hidden INS additives and allergens.
          </p>
        </div>

        {/* Health Profile Multi-Select Chips */}
        <section
          aria-labelledby="health-profiles-heading"
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 id="health-profiles-heading" className="text-sm font-semibold text-slate-900">
              Active Health Profiles
            </h2>
            <span className="text-xs text-slate-500 tabular-nums">
              {activeProfiles.length} selected
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Saved automatically on this device for your family or school audit.
          </p>

          <div className="mt-3 flex flex-wrap gap-2">
            {HEALTH_PROFILES.map((profile) => {
              const selected = activeProfiles.includes(profile.id);
              return (
                <button
                  key={profile.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onToggleProfile(profile.id)}
                  className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
                    selected
                      ? 'border-emerald-700 bg-emerald-700 text-white shadow-sm'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {selected && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                  <span className="whitespace-nowrap">{profile.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Live AI Scanner OR Offline Demo Mode */}
        {offlineDemoMode ? (
          <section
            aria-labelledby="offline-demo-heading"
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <WifiOff className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                <h2 id="offline-demo-heading" className="text-sm font-semibold text-slate-900">
                  Offline Exhibition Demo Presets
                </h2>
              </div>
              <span className="text-xs font-medium text-emerald-800">Zero Wi-Fi needed</span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Tap any Indian packaged snack preset to render a full verdict and log it to
              Canteen Audit.
            </p>

            <div className="mt-4 space-y-2.5">
              {OFFLINE_DEMO_PRESETS.map((preset) => {
                const isSelected = activePresetId === preset.id;
                const verdictColor =
                  preset.analysis.verdict === 'GREEN'
                    ? 'text-emerald-800'
                    : preset.analysis.verdict === 'YELLOW'
                      ? 'text-amber-800'
                      : 'text-rose-800';

                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset)}
                    className={`flex min-h-[56px] w-full items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
                      isSelected
                        ? 'border-slate-900 bg-slate-50 shadow-sm'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {preset.label}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">{preset.packContext}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className={`text-xs font-bold ${verdictColor}`}>
                        {preset.analysis.verdict}
                      </p>
                      <p className="font-mono text-xs text-slate-600 tabular-nums">
                        Score {preset.analysis.score}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        ) : (
          <section
            aria-labelledby="live-scanner-heading"
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`rounded-2xl border bg-white p-4 shadow-sm transition-colors sm:p-5 ${
              isDragging ? 'border-emerald-600 bg-emerald-50/40' : 'border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <h2 id="live-scanner-heading" className="text-sm font-semibold text-slate-900">
                Live Ingredient Label Scanner
              </h2>
              <span className="font-mono text-xs text-slate-500">Max 1024px · &lt;250 KB</span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Point your rear camera at the back-of-pack ingredients list for best accuracy.
            </p>

            {/* Hidden File Inputs */}
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              className="sr-only"
              aria-label="Capture food label photo with rear camera"
            />
            <input
              ref={galleryInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="sr-only"
              aria-label="Upload food label photo from device"
            />

            <div className="mt-4 space-y-2.5">
              <button
                type="button"
                disabled={isScanning}
                onClick={() => cameraInputRef.current?.click()}
                className="flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-xl bg-slate-900 px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition-all duration-150 hover:bg-slate-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
              >
                {isScanning ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                    <span>Auditing Ingredients...</span>
                  </>
                ) : (
                  <>
                    <Camera className="h-5 w-5" aria-hidden="true" />
                    <span>Scan Label with Camera</span>
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={isScanning}
                onClick={() => galleryInputRef.current?.click()}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
              >
                <ImagePlus className="h-4 w-4" aria-hidden="true" />
                <span>Upload Label Photo from Gallery</span>
              </button>
            </div>

            {/* Compressed Thumbnail + Scanning State */}
            {compressedPreview && (
              <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                <div className="relative flex items-center gap-3.5 p-3">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white">
                    <img
                      src={compressedPreview.dataUrl}
                      alt="Compressed packaged food label preview"
                      className="h-full w-full object-cover"
                    />
                    {isScanning && (
                      <div
                        aria-hidden="true"
                        className="animate-scan-sweep absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-emerald-400/0 via-emerald-400/60 to-emerald-400/0"
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-slate-900">
                      {isScanning ? 'Analyzing FSSAI Top-3 & INS codes...' : 'Compressed Label Ready'}
                    </p>
                    <p className="mt-1 font-mono text-xs text-slate-600 tabular-nums">
                      {compressedPreview.sizeKb} KB · {compressedPreview.width}×
                      {compressedPreview.height} JPEG
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Inline Error Message */}
            {scanError && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-900"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />
                  <div className="flex-1">
                    <p className="font-semibold">Unable to complete live scan</p>
                    <p className="mt-0.5 leading-relaxed">{scanError}</p>
                    <button
                      type="button"
                      onClick={onEnableOfflineDemo}
                      className="mt-2 inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-900 hover:bg-rose-100"
                    >
                      <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Switch to Offline Demo Mode</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </section>
        )}
      </div>

      {/* Right Column: Traffic-Light Verdict Card */}
      <div ref={resultRef} className="mt-6 lg:col-span-7 lg:mt-0">
        {latestResult ? (
          <VerdictCard
            analysis={latestResult.analysis}
            source={latestResult.source}
            scannedAtLabel={latestResult.scannedAtLabel}
          />
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <ScanSearch className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-slate-900">
              Ready for Your First Snack Audit
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              {offlineDemoMode
                ? 'Choose any of the three Indian snack presets on the left to inspect its FSSAI Top-3 verdict and bilingual summary.'
                : 'Capture or upload a packaged snack ingredient label to receive an instant traffic-light safety score in English and हिन्दी.'}
            </p>

            <div className="mt-6 divide-y divide-slate-100 border-t border-slate-100">
              <div className="py-3.5">
                <p className="text-xs font-semibold text-slate-900">
                  1. FSSAI Descending-Weight Top-3 Rule
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                  Ingredients are printed from heaviest to lightest. If sugar, palm oil, or maida
                  appears in the first three ingredients, LabelLens triggers an immediate alert.
                </p>
              </div>
              <div className="py-3.5">
                <p className="text-xs font-semibold text-slate-900">
                  2. On-Device Canvas Compression
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                  Photos are resized to max 1024px JPEG under 250 KB in your browser before
                  analysis, keeping scans fast even on weak mobile networks.
                </p>
              </div>
              <div className="pt-3.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                  <Sparkles className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                  <span>3. Automatic Canteen Audit Logging</span>
                </div>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                  Every scan updates your School Canteen Compliance Score directly in browser
                  storage with zero login required.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
