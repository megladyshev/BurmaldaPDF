/**
 * One-rep-max (1RM) estimation.
 *
 * Three equations are offered. Epley and Brzycki are the classical pair: both
 * were fitted on small samples performing a single exercise, and both assume
 * the conversion from a submaximal set to a maximum is the same at every load.
 * Marzagão (2026) drops that assumption, and is the equation the app leads with.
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

const KG_PER_LB = 0.45359237;

/** Constants published with the Marzagão equation. */
const MARZAGAO_REP_EXPONENT = 0.85;
const MARZAGAO_INTERCEPT = -2.55;
const MARZAGAO_LOG_COEFFICIENT = 4.58;

/**
 * Marzagão (2026): 1RM = w * (1 + (reps - 1)^0.85 / (-2.55 + 4.58 * ln(w)))
 *
 * Fitted on 303,494 near-failure sets from 14,966 users across 388 exercises
 * and 16 muscle groups — orders of magnitude more data than the classical
 * equations rest on. Two departures from Epley and Brzycki: the conversion
 * factor varies with the load rather than staying fixed, and repetitions enter
 * sub-linearly. An ablation credited the weight-dependent factor with 91% of
 * the improvement, and the equation beat all four classical benchmarks on
 * every one of the 183 exercises with enough data.
 *
 * The fit was performed on weights as logged in a US consumer app, so `ln(w)`
 * expects POUNDS; the same weight in kilograms would land on a different point
 * of the logarithmic curve. Inputs are converted before the equation is applied
 * and the result is converted back.
 */
export function marzagao(weightKg: number, reps: number): number {
  const weightLb = weightKg / KG_PER_LB;
  const conversion =
    MARZAGAO_INTERCEPT + MARZAGAO_LOG_COEFFICIENT * Math.log(weightLb);

  // Below roughly 0.8 kg the denominator turns non-positive and the equation
  // stops being meaningful; fall back rather than return a negative max.
  if (conversion <= 0) return Number.NaN;

  const oneRepMaxLb =
    weightLb *
    (1 + Math.pow(Math.max(0, reps - 1), MARZAGAO_REP_EXPONENT) / conversion);

  return oneRepMaxLb * KG_PER_LB;
}

/** Rounds to one decimal place for display. */
export function round(value: number): number {
  return Math.round(value * 10) / 10;
}

/** True when the inputs produce meaningful results for every formula. */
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

/**
 * Inverts Marzagão numerically.
 *
 * The equation cannot be rearranged for weight in closed form because the
 * weight appears both as a multiplier and inside the logarithm. It is strictly
 * increasing in weight, so a bisection converges quickly and to any precision
 * the display needs.
 */
export function marzagaoWeightForReps(
  oneRepMax: number,
  targetReps: number,
): number {
  let low = 0.8;
  let high = oneRepMax;

  for (let i = 0; i < 60; i++) {
    const mid = (low + high) / 2;
    if (marzagao(mid, targetReps) < oneRepMax) {
      low = mid;
    } else {
      high = mid;
    }
  }

  return (low + high) / 2;
}

export interface RepCurve {
  /** Rep counts on the X axis, from 1 to CHART_MAX_REPS. */
  reps: number[];
  epley: number[];
  brzycki: number[];
  marzagao: number[];
}

/**
 * Builds the weight-per-rep-count curve for each formula, anchored on the 1RM
 * that formula derives from the given working set.
 *
 * `repFactor` rescales reps for the classical formulas only; see
 * src/exercises.ts for why Marzagão needs no such correction.
 */
export function repCurve(weight: number, reps: number, repFactor = 1): RepCurve {
  const epleyMax = epley(weight, reps * repFactor);
  const brzyckiMax = brzycki(weight, reps * repFactor);
  const marzagaoMax = marzagao(weight, reps);
  const repCounts = Array.from({ length: CHART_MAX_REPS }, (_, i) => i + 1);

  return {
    reps: repCounts,
    epley: repCounts.map((r) => round(epleyWeightForReps(epleyMax, r * repFactor))),
    brzycki: repCounts.map((r) =>
      round(brzyckiWeightForReps(brzyckiMax, r * repFactor)),
    ),
    marzagao: repCounts.map((r) => round(marzagaoWeightForReps(marzagaoMax, r))),
  };
}

export interface Estimate {
  /** 1RM by Marzagão, in kg — the headline figure. */
  marzagao: number;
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
 * Estimates the 1RM for a working set and widens the result into a range.
 *
 * The range is not rounding slack. Nuzzo et al. (2024) report a between-
 * individual standard deviation near 2.5 reps at 80% 1RM, so two lifters
 * moving the same weight for the same reps can genuinely differ. Shifting the
 * rep count by one standard deviation either way turns that spread into
 * kilograms.
 */
export function estimate(
  weight: number,
  reps: number,
  repFactor = 1,
  repSd = 0,
): Estimate {
  const classicalReps = reps * repFactor;
  const lowReps = Math.max(0, reps - repSd);
  const highReps = Math.min(MAX_REPS, reps + repSd);

  const atLow = [
    epley(weight, Math.max(0, classicalReps - repSd * repFactor)),
    brzycki(weight, Math.max(0, classicalReps - repSd * repFactor)),
    marzagao(weight, lowReps),
  ];
  const atHigh = [
    epley(weight, classicalReps + repSd * repFactor),
    brzycki(weight, classicalReps + repSd * repFactor),
    marzagao(weight, highReps),
  ];

  return {
    marzagao: round(marzagao(weight, reps)),
    epley: round(epley(weight, classicalReps)),
    brzycki: round(brzycki(weight, classicalReps)),
    low: round(Math.min(...atLow)),
    high: round(Math.max(...atHigh)),
  };
}
