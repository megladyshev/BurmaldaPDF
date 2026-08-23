export interface HistoryEntry {
  id: string;
  /** ISO 8601 timestamp of when the calculation was saved. */
  date: string;
  /** Working weight in kg. */
  weight: number;
  /** Repetitions performed with the working weight. */
  reps: number;
  /** Estimated 1RM by Epley, in kg. */
  epley: number;
  /** Estimated 1RM by Brzycki, in kg. */
  brzycki: number;
}
