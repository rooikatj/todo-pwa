import type { Filter, TodoData } from './types';

// New key on purpose: the old 'todo-pwa:v1' data (weekday/weekend cycles) is
// left in localStorage untouched and never read, per the "start fresh" spec.
const DATA_KEY = 'pocket:todo:v1';
const FILTER_KEY = 'pocket:todo:filter';

function emptyData(): TodoData {
  return { version: 1, items: [] };
}

function isValid(data: unknown): data is TodoData {
  if (!data || typeof data !== 'object') return false;
  const d = data as Record<string, unknown>;
  return d.version === 1 && Array.isArray(d.items);
}

export function loadTodos(): TodoData {
  try {
    const raw = localStorage.getItem(DATA_KEY);
    if (!raw) return emptyData();
    const parsed: unknown = JSON.parse(raw);
    return isValid(parsed) ? parsed : emptyData();
  } catch {
    return emptyData();
  }
}

export function saveTodos(data: TodoData): void {
  localStorage.setItem(DATA_KEY, JSON.stringify(data));
}

export function loadFilter(): Filter {
  const v = localStorage.getItem(FILTER_KEY);
  return v === 'work' || v === 'personal' ? v : 'all';
}

export function saveFilter(f: Filter): void {
  localStorage.setItem(FILTER_KEY, f);
}
