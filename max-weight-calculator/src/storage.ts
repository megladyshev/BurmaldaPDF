import AsyncStorage from '@react-native-async-storage/async-storage';

import { DEFAULT_EXERCISE_ID, EXERCISES, type ExerciseId } from './exercises';
import { marzagao, round } from './formulas';
import type { HistoryEntry } from './types';

const HISTORY_KEY = 'max-weight-calculator/history';

function toExerciseId(value: unknown): ExerciseId {
  // Entries saved before exercises existed, or written by a newer build with
  // an exercise this version does not know, fall back to the default.
  return EXERCISES.some((exercise) => exercise.id === value)
    ? (value as ExerciseId)
    : DEFAULT_EXERCISE_ID;
}

function toHistoryEntry(value: unknown): HistoryEntry | null {
  if (typeof value !== 'object' || value === null) return null;
  const entry = value as Record<string, unknown>;
  if (
    typeof entry.id !== 'string' ||
    typeof entry.date !== 'string' ||
    typeof entry.weight !== 'number' ||
    typeof entry.reps !== 'number' ||
    typeof entry.epley !== 'number' ||
    typeof entry.brzycki !== 'number'
  ) {
    return null;
  }

  return {
    id: entry.id,
    date: entry.date,
    exerciseId: toExerciseId(entry.exerciseId),
    weight: entry.weight,
    reps: entry.reps,
    // Entries written before the Marzagão estimate existed are recomputed.
    marzagao:
      typeof entry.marzagao === 'number'
        ? entry.marzagao
        : round(marzagao(entry.weight, entry.reps)),
    epley: entry.epley,
    brzycki: entry.brzycki,
  };
}

/** Reads the saved history, newest first. Returns [] when nothing is stored. */
export async function loadHistory(): Promise<HistoryEntry[]> {
  const raw = await AsyncStorage.getItem(HISTORY_KEY);
  if (!raw) return [];

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(toHistoryEntry)
      .filter((entry): entry is HistoryEntry => entry !== null)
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
