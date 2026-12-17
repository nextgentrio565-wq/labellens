export type HealthProfileId =
  | 'kid-safe'
  | 'diabetic'
  | 'hypertension'
  | 'allergy';

export interface HealthProfileOption {
  id: HealthProfileId;
  label: string;
  shortLabel: string;
  promptHint: string;
}

export type VerdictLevel = 'GREEN' | 'YELLOW' | 'RED';

export type IngredientSeverity = 'low' | 'medium' | 'high';

export interface FlaggedIngredient {
  name: string;
  reason: string;
  severity: IngredientSeverity;
}

export interface ScanAnalysis {
  product_guess: string;
  verdict: VerdictLevel;
  score: number;
  top_3_warning: string | null;
  flagged_ingredients: FlaggedIngredient[];
  allergens_detected: string[];
  summary_en: string;
  summary_hi: string;
}

export type ScanSource = 'Live' | 'Demo';

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  source: ScanSource;
  analysis: ScanAnalysis;
  profilesActive: HealthProfileId[];
}

export type AppTab = 'scan' | 'audit' | 'plans';
