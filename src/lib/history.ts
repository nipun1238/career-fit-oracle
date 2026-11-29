import type { HistoryItem } from "./analysis-schema";

const KEY = "resume-analyzer-history-v1";

export function loadHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as HistoryItem[]) : [];
  } catch {
    return [];
  }
}
function save(items: HistoryItem[]) {
  localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new Event("history-change"));
}
export function addHistory(item: HistoryItem) {
  save([item, ...loadHistory()].slice(0, 50));
}
export function deleteHistory(id: string) {
  save(loadHistory().filter((h) => h.id !== id));
}
export function clearHistory() {
  save([]);
}
