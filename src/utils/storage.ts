import type { ScreeningRecord } from '../types/screening';

const STORAGE_KEY = 'somniaguard_screening_history_v2';

export function loadScreeningHistory(): ScreeningRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as ScreeningRecord[];
  } catch {
    return [];
  }
}

export function saveScreeningHistory(records: ScreeningRecord[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearScreeningHistoryStorage(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore errors gracefully
  }
}
