import type { AppData, AppDataV1 } from './types';

const STORAGE_KEY = 'todo-pwa:v1';

function defaultState(): AppData {
  return {
    version: 2,
    home: [],
    weekday: { work: [], me: [], home: [] },
    weekend: { work: [], me: [], home: [] },
    cycle: { lastProcessedKey: null },
  };
}

function isV1(data: unknown): data is AppDataV1 {
  const d = data as Record<string, unknown>;
  return d.version === 1 && Array.isArray(d.weekday) && Array.isArray(d.weekend);
}

function migrateV1(old: AppDataV1): AppData {
  return {
    version: 2,
    home: old.home,
    weekday: { work: old.weekday, me: [], home: [] },
    weekend: { work: [], me: [], home: old.weekend },
    cycle: old.cycle,
  };
}

function isCycleItems(x: unknown): boolean {
  if (!x || typeof x !== 'object') return false;
  const d = x as Record<string, unknown>;
  return Array.isArray(d.work) && Array.isArray(d.me) && Array.isArray(d.home);
}

function isValid(data: unknown): data is AppData {
  if (!data || typeof data !== 'object') return false;
  const d = data as Record<string, unknown>;
  return (
    d.version === 2 &&
    Array.isArray(d.home) &&
    isCycleItems(d.weekday) &&
    isCycleItems(d.weekend) &&
    typeof d.cycle === 'object' &&
    d.cycle !== null
  );
}

export function loadState(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    if (isV1(parsed)) return migrateV1(parsed);
    return isValid(parsed) ? parsed : defaultState();
  } catch {
    return defaultState();
  }
}

export function saveState(data: AppData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
