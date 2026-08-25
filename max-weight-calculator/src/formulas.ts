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
 *
 * `repFactor` rescales reps onto the bench-press-calibrated scale the formulas
 * were validated against; see src/exercises.ts for where the value comes from.
 */
export function repCurve(weight: number, reps: number, repFactor = 1): RepCurve {
  const epleyMax = epley(weight, reps * repFactor);
  const brzyckiMax = brzycki(weight, reps * repFactor);
  const repCounts = Array.from({ length: CHART_MAX_REPS }, (_, i) => i + 1);

  return {
    reps: repCounts,
    epley: repCounts.map((r) =>
      round(epleyWeightForReps(epleyMax, r * repFactor)),
    ),
    brzycki: repCounts.map((r) =>
      round(brzyckiWeightForReps(brzyckiMax, r * repFactor)),
    ),
  };
}

export interface Estimate {
  /** 1RM by Epley, in kg. */
  epley: number;
  /** 1RM by Brzycki, in kg. */
  brzycki: number;
  /** Low end of the plausible range, in kg. */
  low: number;
  /** High end of the plausible range, in kg. */
  high: number;
}

/**
 * Estimates the 1RM for a working set, applying the exercise's rep correction
 * and widening the result into a range.
 *
 * The range reflects real between-individual spread rather than rounding: Nuzzo
 * et al. (2024) report a standard deviation of about 2.5 reps at 80% 1RM, so
 * two lifters moving the same weight for the same reps can have genuinely
 * different maxima. Shifting the rep count by one standard deviation in each
 * direction converts that spread into kilograms.
 */
export function estimate(
  weight: number,
  reps: number,
  repFactor = 1,
  repSd = 0,
): Estimate {
  const effective = reps * repFactor;
  const epleyMax = epley(weight, effective);
  const brzyckiMax = brzycki(weight, effective);

  // Fewer reps than assumed implies a lower max, and vice versa.
  const lowReps = Math.max(0, effective - repSd * repFactor);
  const highReps = Math.min(MAX_REPS, effective + repSd * repFactor);

  return {
    epley: round(epleyMax),
    brzycki: round(brzyckiMax),
    low: round(Math.min(epley(weight, lowReps), brzycki(weight, lowReps))),
    high: round(Math.max(epley(weight, highReps), brzycki(weight, highReps))),
  };
}
