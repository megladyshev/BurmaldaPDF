/**
 * One-rep-max (1RM) estimation formulas.
 *
 * Both formulas estimate the maximum weight liftable for a single repetition
 * from a working set of `weight` kg performed for `reps` repetitions.
 */

/** Repetition range the app supports. Brzycki diverges past ~12 reps. */
export const MIN_REPS = 1;
export const MAX_REPS = 12;

/** Number of reps plotted on the chart's X axis. */
export const CHART_MAX_REPS = 10;

/**
 * Epley: 1RM = weight * (1 + reps / 30)
 */
export function epley(weight: number, reps: number): number {
  return weight * (1 + reps / 30);
}

/**
 * Brzycki: 1RM = weight * 36 / (37 - reps)
 *
 * Undefined at 37 reps and nonsensical beyond, so callers must keep reps
 * within MIN_REPS..MAX_REPS.
 */
export function brzycki(weight: number, reps: number): number {
  return (weight * 36) / (37 - reps);
}

/** Rounds to one decimal place for display. */
export function round(value: number): number {
  return Math.round(value * 10) / 10;
}

/** True when the inputs produce meaningful results for both formulas. */
export function isValidInput(weight: number, reps: number): boolean {
  return (
    Number.isFinite(weight) &&
    weight > 0 &&
    Number.isInteger(reps) &&
    reps >= MIN_REPS &&
    reps <= MAX_REPS
  );
}

/**
 * Inverts Epley: the weight that can be lifted for `targetReps` given a 1RM.
 */
export function epleyWeightForReps(oneRepMax: number, targetReps: number): number {
  return oneRepMax / (1 + targetReps / 30);
}

/**
 * Inverts Brzycki: the weight that can be lifted for `targetReps` given a 1RM.
 */
export function brzyckiWeightForReps(oneRepMax: number, targetReps: number): number {
  return (oneRepMax * (37 - targetReps)) / 36;
}

export interface RepCurve {
  /** Rep counts on the X axis, from 1 to CHART_MAX_REPS. */
  reps: number[];
  /** Weight predicted by Epley for each rep count. */
  epley: number[];
  /** Weight predicted by Brzycki for each rep count. */
  brzycki: number[];
}

/**
 * Builds the weight-per-rep-count curve for both formulas, anchored on the
 * 1RM each formula derives from the given working set.
 */
export function repCurve(weight: number, reps: number): RepCurve {
  const epleyMax = epley(weight, reps);
  const brzyckiMax = brzycki(weight, reps);
  const repCounts = Array.from({ length: CHART_MAX_REPS }, (_, i) => i + 1);

  return {
    reps: repCounts,
    epley: repCounts.map((r) => round(epleyWeightForReps(epleyMax, r))),
    brzycki: repCounts.map((r) => round(brzyckiWeightForReps(brzyckiMax, r))),
  };
}
