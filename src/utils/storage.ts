import { AuditLogEntry, HealthProfileId } from '../types';

const PROFILES_STORAGE_KEY = 'labellens_health_profiles_v1';
const AUDIT_LOG_STORAGE_KEY = 'labellens_audit_log_v1';

const VALID_PROFILES = new Set<HealthProfileId>([
  'kid-safe',
  'diabetic',
  'hypertension',
  'allergy',
]);

export function loadHealthProfiles(): HealthProfileId[] {
  try {
    const raw = window.localStorage.getItem(PROFILES_STORAGE_KEY);
    if (!raw) return ['kid-safe'];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return ['kid-safe'];
    return parsed.filter((id): id is HealthProfileId => VALID_PROFILES.has(id));
  } catch {
    return ['kid-safe'];
  }
}

export function saveHealthProfiles(profiles: HealthProfileId[]): void {
  try {
    window.localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(profiles));
  } catch {
    // Ignore storage quota issues cleanly
  }
}

export function loadAuditLog(): AuditLogEntry[] {
  try {
    const raw = window.localStorage.getItem(AUDIT_LOG_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

export function saveAuditLog(entries: AuditLogEntry[]): void {
  try {
    window.localStorage.setItem(AUDIT_LOG_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage quota issues cleanly
  }
}

export function clearAuditLogStorage(): void {
  try {
    window.localStorage.removeItem(AUDIT_LOG_STORAGE_KEY);
  } catch {
    // Ignore storage errors cleanly
  }
}
