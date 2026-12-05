import type { DashboardData } from "../types";

const STORAGE_KEY = "ozt-homepage-dashboard-draft-v1";

export interface StoredDraft {
  savedAt: string;
  data: DashboardData;
}

export function readDashboardDraft(): StoredDraft | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object" || !("data" in value) || !("savedAt" in value)) return null;
    return value as StoredDraft;
  } catch {
    return null;
  }
}

export function writeDashboardDraft(data: DashboardData): StoredDraft {
  const draft = { savedAt: new Date().toISOString(), data };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
  return draft;
}

export function clearDashboardDraft(): void {
  window.localStorage.removeItem(STORAGE_KEY);
}
