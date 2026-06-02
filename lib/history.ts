export const HISTORY_KEY = 'selacode.history';
export const HISTORY_MAX = 10;

export interface HistoryItem {
  text: string;
  at: number;
}

export function loadHistory(): HistoryItem[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const v = JSON.parse(raw);
    if (!Array.isArray(v)) return [];
    return v.filter((x): x is HistoryItem => typeof x?.text === 'string').slice(0, HISTORY_MAX);
  } catch {
    return [];
  }
}

export function saveHistory(items: HistoryItem[]) {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, HISTORY_MAX)));
}

export function pushHistory(items: HistoryItem[], text: string): HistoryItem[] {
  const t = text.trim();
  if (!t) return items;
  const filtered = items.filter((x) => x.text !== t);
  return [{ text: t, at: Date.now() }, ...filtered].slice(0, HISTORY_MAX);
}

export function clearHistory() {
  if (typeof localStorage === 'undefined') return;
  localStorage.removeItem(HISTORY_KEY);
}
