import type { ExerciseId } from './exercises';

export interface HistoryEntry {
  id: string;
  /** ISO 8601 timestamp of when the calculation was saved. */
  date: string;
  /** Which lift the set belongs to. */
  exerciseId: ExerciseId;
  /** Working weight in kg. */
  weight: number;
  /** Repetitions performed with the working weight. */
  reps: number;
  /** Estimated 1RM by Marzagão, in kg. */
  marzagao: number;
  /** Estimated 1RM by Epley, in kg. */
  epley: number;
  /** Estimated 1RM by Brzycki, in kg. */
  brzycki: number;
}
