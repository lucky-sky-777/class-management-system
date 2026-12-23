import type { SearchHistoryItem } from "./types";

function normalize(text: string) {
  return text.trim().normalize("NFC").toLocaleLowerCase("vi");
}

export function sortHistory(history: SearchHistoryItem[], query: string) {
  const term = normalize(query);
  if (!term) return history;

  // Preserve recency within each match group.
  const groups: SearchHistoryItem[][] = [[], [], [], []];
  for (const item of history) {
    const text = normalize(item.search_query);
    const rank = text === term ? 0 : text.startsWith(term) ? 1 : text.includes(term) ? 2 : 3;
    groups[rank].push(item);
  }
  return groups.flat();
}
