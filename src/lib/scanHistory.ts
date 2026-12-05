import { AnalysisResult, RiskLevel } from "./types";

export interface ScanRecord {
  id: string;
  timestamp: string;
  type: "Message Scan" | "URL Scan";
  inputPreview: string;
  result: AnalysisResult;
  isDemo?: boolean;
}

export interface UserPreferences {
  displayName: string;
  email: string;
  emailNotifications: boolean;
  securityAlerts: boolean;
  scanReports: boolean;
  strictUrlMode: boolean;
  autoSaveHistory: boolean;
}

const HISTORY_KEY = "veylora_scan_history_v1";
const PREFS_KEY = "veylora_user_prefs_v1";

export const DEFAULT_PREFS: UserPreferences = {
  displayName: "Chinmayi S",
  email: "chinmayi@veylora.ai",
  emailNotifications: true,
  securityAlerts: true,
  scanReports: true,
  strictUrlMode: true,
  autoSaveHistory: true,
};

export function loadScanHistory(): ScanRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveScanRecord(record: ScanRecord): ScanRecord[] {
  const existing = loadScanHistory();
  const updated = [record, ...existing].slice(0, 50);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota errors
    }
  }
  return updated;
}

export function clearScanHistory(): void {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(HISTORY_KEY);
  }
}

export function loadUserPrefs(): UserPreferences {
  if (typeof window === "undefined") return DEFAULT_PREFS;
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    return { ...DEFAULT_PREFS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function saveUserPrefs(prefs: UserPreferences): void {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore
    }
  }
}

export function riskToSemanticLabel(level: RiskLevel): "Malicious" | "Suspicious" | "Safe" {
  if (level === "CRITICAL" || level === "HIGH") return "Malicious";
  if (level === "MEDIUM") return "Suspicious";
  return "Safe";
}
