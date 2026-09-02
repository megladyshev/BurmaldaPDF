/**
 * Exercise catalogue and the research behind the per-exercise handling.
 *
 * Only two studies inform this file, both chosen for the weight of their
 * evidence rather than for how often they are quoted:
 *
 * 1. Nuzzo et al. (2024), Sports Medicine — a meta-regression over 952
 *    repetitions-to-failure tests from 7289 individuals across 269 studies.
 *    Sex, age and training status barely moved the reps~%1RM relationship;
 *    exercise was the one moderator that did. Only the bench press and the leg
 *    press differed enough to warrant their own tables. Bench press point
 *    estimates: 4 reps at 90% 1RM, 8 at 80%, 11 at 70%. The leg press sustains
 *    roughly 13 reps at 80% 1RM. Everything else falls under the general model.
 *
 * 2. Marzagão (2026) — a 1RM equation fitted on 303,494 near-failure sets from
 *    14,966 users across 388 exercises. Because it was fitted across the whole
 *    exercise catalogue rather than on one lift, it needs no per-exercise
 *    correction and is applied exactly as published.
 *
 * Smaller validation studies were deliberately left out: their samples run to
 * a few dozen, often untrained, participants, and the meta-regression above
 * already subsumes what they measured.
 *
 * The correction stays deliberately narrow. `repFactor` is 1 wherever the
 * research offers no separate model, so only the leg press is rescaled, and it
 * applies solely to the classical formulas that were fitted on the bench press.
 */

export type ExerciseId =
  | 'bench-press'
  | 'squat'
  | 'deadlift'
  | 'leg-press'
  | 'overhead-press'
  | 'barbell-row'
  | 'biceps-curl';

export interface Exercise {
  id: ExerciseId;
  name: string;
  /** Muscle group shown under the name. */
  group: string;
  /**
   * Scales the repetitions entering Epley and Brzycki.
   *
   * Both were fitted on the bench press, so the bench is the baseline at 1.0.
   * An exercise that sustains more reps at the same relative load would
   * otherwise inflate their estimate, so its reps are scaled down by the ratio
   * of the published point estimates. Marzagão is left untouched.
   */
  repFactor: number;
  /** Plain-language basis for `repFactor`, shown in the app. */
  note: string;
}

/**
 * Leg press: 8 reps at 80% 1RM on the bench press against roughly 13 on the
 * leg press (Nuzzo et al. 2024). The ratio rescales leg-press repetitions onto
 * the bench-calibrated scale the classical formulas expect.
 */
const LEG_PRESS_FACTOR = 8 / 13;

export const EXERCISES: Exercise[] = [
  {
    id: 'bench-press',
    name: 'Жим лёжа',
    group: 'Грудь, трицепс',
    repFactor: 1,
    note: 'Базовое упражнение: классические формулы выведены именно на жиме лёжа, поправка не нужна.',
  },
  {
    id: 'squat',
    name: 'Присед со штангой',
    group: 'Ноги, ягодицы',
    repFactor: 1,
    note: 'Отдельной модели у приседа нет — он попадает в общую таблицу Nuzzo (2024), поправка не применяется.',
  },
  {
    id: 'deadlift',
    name: 'Становая тяга',
    group: 'Спина, ноги',
    repFactor: 1,
    note: 'Отдельной модели у становой нет — общая таблица Nuzzo (2024), поправка не применяется.',
  },
  {
    id: 'leg-press',
    name: 'Жим ногами',
    group: 'Ноги',
    repFactor: LEG_PRESS_FACTOR,
    note: 'Единственное упражнение с поправкой: при 80% 1ПМ в жиме ногами делают около 13 повторов против 8 в жиме лёжа (Nuzzo, 2024). Без неё классические формулы завышают максимум.',
  },
  {
    id: 'overhead-press',
    name: 'Жим стоя',
    group: 'Плечи, трицепс',
    repFactor: 1,
    note: 'Отдельной модели нет — общая таблица Nuzzo (2024), поправка не применяется.',
  },
  {
    id: 'barbell-row',
    name: 'Тяга в наклоне',
    group: 'Спина',
    repFactor: 1,
    note: 'Отдельной модели нет — общая таблица Nuzzo (2024), поправка не применяется.',
  },
  {
    id: 'biceps-curl',
    name: 'Подъём на бицепс',
    group: 'Бицепс',
    repFactor: 1,
    note: 'Отдельной модели нет — общая таблица Nuzzo (2024), поправка не применяется.',
  },
];

export const DEFAULT_EXERCISE_ID: ExerciseId = 'bench-press';

export function getExercise(id: ExerciseId): Exercise {
  const found = EXERCISES.find((exercise) => exercise.id === id);
  if (!found) throw new Error(`Unknown exercise: ${id}`);
  return found;
}

/**
 * Between-individual spread reported by Nuzzo et al. (2024): about 2.51 reps of
 * standard deviation at 80% 1RM. Used to show an honest range rather than a
 * single falsely precise number.
 */
export const REP_SD_AT_80_PERCENT = 2.51;

export interface Source {
  label: string;
  detail: string;
  url: string;
}

export const SOURCES: Source[] = [
  {
    label: 'Marzagão, 2026',
    detail:
      'A Weight-Dependent 1RM Prediction Equation. 303 494 подхода до отказа, 14 966 человек, 388 упражнений. Точнее всех четырёх классических формул на каждом из 183 упражнений с достаточными данными.',
    url: 'https://sportrxiv.org/index.php/server/preprint/view/768',
  },
  {
    label: 'Nuzzo et al., 2024',
    detail:
      'Maximal Number of Repetitions at Percentages of the One Repetition Maximum. Sports Medicine. Мета-регрессия: 952 теста, 7289 человек, 269 исследований.',
    url: 'https://link.springer.com/article/10.1007/s40279-023-01937-7',
  },
];
