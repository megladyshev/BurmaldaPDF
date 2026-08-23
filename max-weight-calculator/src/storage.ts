import AsyncStorage from '@react-native-async-storage/async-storage';

import type { HistoryEntry } from './types';

const HISTORY_KEY = 'max-weight-calculator/history';

function isHistoryEntry(value: unknown): value is HistoryEntry {
  if (typeof value !== 'object' || value === null) return false;
  const entry = value as Record<string, unknown>;
  return (
    typeof entry.id === 'string' &&
    typeof entry.date === 'string' &&
    typeof entry.weight === 'number' &&
    typeof entry.reps === 'number' &&
    typeof entry.epley === 'number' &&
    typeof entry.brzycki === 'number'
  );
}

/** Reads the saved history, newest first. Returns [] when nothing is stored. */
export async function loadHistory(): Promise<HistoryEntry[]> {
  const raw = await AsyncStorage.getItem(HISTORY_KEY);
  if (!raw) return [];

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(isHistoryEntry)
      .sort((a, b) => b.date.localeCompare(a.date));
  } catch {
    // Corrupted payload: start over rather than crashing the screen.
    return [];
  }
}

/** Prepends an entry and returns the updated history. */
export async function saveEntry(entry: HistoryEntry): Promise<HistoryEntry[]> {
  const history = await loadHistory();
  const updated = [entry, ...history];
  await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  return updated;
}

/** Removes one entry by id and returns the updated history. */
export async function deleteEntry(id: string): Promise<HistoryEntry[]> {
  const history = await loadHistory();
  const updated = history.filter((entry) => entry.id !== id);
  await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  return updated;
}

/** Drops the whole history. */
export async function clearHistory(): Promise<void> {
  await AsyncStorage.removeItem(HISTORY_KEY);
}
