/**
 * Anthropometric profile and the strength normalisations built on it.
 *
 * Two findings have to be kept apart, because they look contradictory and are
 * not:
 *
 * - Nuzzo et al. (2024) found sex, age and training status barely move the
 *   reps~%1RM relationship. How many repetitions you get out of 80% of your
 *   maximum is essentially the same whoever you are. So the profile must NOT
 *   alter the 1RM estimated from a working set — doing that would contradict
 *   the strongest evidence the app rests on.
 *
 * - Scientific Reports (2026), "Normalization of muscle strength measures in
 *   barbell exercises by sex, age, and anthropometry" — 1RM measured in the
 *   bench press, back squat and deadlift in 393 people (197 women, 196 men) aged
 *   16-64, from beginners to elite powerlifters. Age, body mass and height
 *   were all significant determinants of maximal strength across all three
 *   lifts. So the profile absolutely does belong in the interpretation: the
 *   same 120 kg means something different for a 60 kg lifter and a 110 kg one.
 *
 * The profile is therefore used to normalise the result, never to compute it.
 * That paper's own z-score model is not reproduced here — its regression
 * coefficients are not published in a form this app can cite — so the
 * normalisations below use the two established scoring systems instead.
 */

import type { ExerciseId } from './exercises';

export type Sex = 'male' | 'female';

export interface Profile {
  sex: Sex;
  /** Years. */
  age: number | null;
  /** Body mass in kg. */
  bodyweight: number | null;
  /** Standing height in cm. */
  height: number | null;
}

export const EMPTY_PROFILE: Profile = {
  sex: 'male',
  age: null,
  bodyweight: null,
  height: null,
};

/**
 * DOTS polynomial coefficients, ordered from the fourth-degree term down.
 * Published for men and women separately; the women's set was fitted on
 * women's competition results.
 */
const DOTS_COEFFICIENTS: Record<Sex, readonly number[]> = {
  male: [-0.000001093, 0.0007391293, -0.1918759221, 24.0900756, -307.75076],
  female: [-0.0000010706, 0.0005158568, -0.1126655495, 13.6175032, -57.96288],
};

/** Body masses the polynomial was fitted over; outside it the curve misbehaves. */
const DOTS_MIN_BODYWEIGHT = 40;
const DOTS_MAX_BODYWEIGHT: Record<Sex, number> = { male: 210, female: 150 };

/**
 * Bodyweight-adjusted strength score on the DOTS scale.
 *
 * DOTS is normally computed on a three-lift total; applied to a single lift it
 * still does what is wanted here — divide out the bodyweight advantage so two
 * lifters of different sizes can be compared — but the number is not an
 * official DOTS score and should not be read as one.
 */
export function dotsScore(
  liftKg: number,
  bodyweightKg: number,
  sex: Sex,
): number | null {
  if (!Number.isFinite(liftKg) || !Number.isFinite(bodyweightKg)) return null;

  const bw = Math.min(
    Math.max(bodyweightKg, DOTS_MIN_BODYWEIGHT),
    DOTS_MAX_BODYWEIGHT[sex],
  );
  const denominator = DOTS_COEFFICIENTS[sex].reduce(
    (acc, coefficient) => acc * bw + coefficient,
    0,
  );

  if (denominator <= 0) return null;
  return (liftKg * 500) / denominator;
}

/**
 * McCulloch age coefficients as published by USA Powerlifting. The table is
 * flat at 1.00 through age 40 and climbs from there; these are the tabulated
 * values, and ages between the sparse entries above 60 are interpolated.
 */
const MCCULLOCH_TABLE: ReadonlyArray<readonly [number, number]> = [
  [40, 1.0],
  [41, 1.01],
  [42, 1.02],
  [43, 1.031],
  [44, 1.043],
  [45, 1.055],
  [46, 1.068],
  [47, 1.082],
  [48, 1.097],
  [49, 1.113],
  [50, 1.13],
  [51, 1.147],
  [52, 1.165],
  [53, 1.184],
  [54, 1.204],
  [55, 1.225],
  [56, 1.246],
  [57, 1.268],
  [58, 1.291],
  [59, 1.315],
  [60, 1.34],
  [65, 1.511],
  [70, 1.645],
  [75, 1.835],
  [80, 2.05],
  [90, 2.549],
];

/** Multiplier that puts a masters lifter's result on an open-class footing. */
export function mccullochFactor(age: number): number {
  if (!Number.isFinite(age) || age <= 40) return 1;

  const last = MCCULLOCH_TABLE[MCCULLOCH_TABLE.length - 1];
  if (age >= last[0]) return last[1];

  for (let i = 1; i < MCCULLOCH_TABLE.length; i++) {
    const [upperAge, upperFactor] = MCCULLOCH_TABLE[i];
    if (age > upperAge) continue;

    const [lowerAge, lowerFactor] = MCCULLOCH_TABLE[i - 1];
    if (age === upperAge) return upperFactor;

    const t = (age - lowerAge) / (upperAge - lowerAge);
    return lowerFactor + t * (upperFactor - lowerFactor);
  }

  return 1;
}

/** Body mass index, the one thing height supports without further assumptions. */
export function bmi(bodyweightKg: number, heightCm: number): number | null {
  if (!Number.isFinite(bodyweightKg) || !Number.isFinite(heightCm)) return null;
  if (heightCm <= 0) return null;

  const metres = heightCm / 100;
  return bodyweightKg / (metres * metres);
}

/**
 * Relative strength at the 90th percentile among competing powerlifters aged
 * 18-35, from Latella et al. (2024) — normative data over 809,986 competition
 * entries (571,650 men, 238,336 women) in drug-tested, unequipped federations.
 *
 * Only the three competition lifts have published norms, so the other
 * exercises show no benchmark rather than a borrowed one. This is a
 * competition population, not the general public: it is a hard yardstick, and
 * the app says so.
 */
export const ELITE_BENCHMARK: Partial<Record<ExerciseId, Record<Sex, number>>> = {
  squat: { male: 2.83, female: 2.26 },
  'bench-press': { male: 1.95, female: 1.35 },
  deadlift: { male: 3.25, female: 2.66 },
};

/** Share of that benchmark the lifter reaches, as a fraction. */
export function benchmarkShare(
  relative: number,
  exerciseId: ExerciseId,
  sex: Sex,
): number | null {
  const benchmark = ELITE_BENCHMARK[exerciseId];
  if (!benchmark) return null;
  return relative / benchmark[sex];
}

export interface Normalisation {
  /** 1RM as a multiple of body mass. */
  relative: number | null;
  /** Bodyweight-adjusted score on the DOTS scale. */
  dots: number | null;
  /** DOTS after the masters age coefficient, when one applies. */
  ageAdjustedDots: number | null;
  /** The age coefficient itself; 1 below 40. */
  ageFactor: number;
  bmi: number | null;
  /** Relative strength as a share of the 90th-percentile benchmark. */
  benchmarkShare: number | null;
  /** The benchmark itself, in multiples of body mass. */
  benchmark: number | null;
}

/** Puts a 1RM in context using whatever the profile provides. */
export function normalise(
  oneRepMaxKg: number,
  profile: Profile,
  exerciseId: ExerciseId,
): Normalisation {
  const { sex, age, bodyweight, height } = profile;

  const dots =
    bodyweight !== null ? dotsScore(oneRepMaxKg, bodyweight, sex) : null;
  const ageFactor = age !== null ? mccullochFactor(age) : 1;
  const relative =
    bodyweight !== null && bodyweight > 0 ? oneRepMaxKg / bodyweight : null;
  const benchmark = ELITE_BENCHMARK[exerciseId]?.[sex] ?? null;

  return {
    relative,
    dots,
    ageAdjustedDots: dots !== null && ageFactor !== 1 ? dots * ageFactor : null,
    ageFactor,
    bmi: bodyweight !== null && height !== null ? bmi(bodyweight, height) : null,
    benchmark,
    benchmarkShare:
      relative !== null ? benchmarkShare(relative, exerciseId, sex) : null,
  };
}

export interface ProfileSource {
  label: string;
  detail: string;
  url: string;
}

export const PROFILE_SOURCES: ProfileSource[] = [
  {
    label: 'Latella et al., 2024',
    detail:
      'Normative data for the squat, bench press and deadlift exercises in powerlifting. J Sci Med Sport. 809 986 соревновательных результатов: 571 650 мужских, 238 336 женских.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/39060209/',
  },
  {
    label: 'Scientific Reports, 2026',
    detail:
      'Normalization of muscle strength measures in barbell exercises by sex, age, and anthropometry. Scientific Reports. 393 человека 16–64 лет: возраст, масса тела и рост значимо определяют максимальную силу в жиме, приседе и становой.',
    url: 'https://www.nature.com/articles/s41598-026-60646-z',
  },
];
