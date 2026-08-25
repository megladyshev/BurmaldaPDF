/**
 * Exercise catalogue with the research-derived corrections applied on top of
 * the Epley and Brzycki estimates.
 *
 * Two findings drive the per-exercise handling:
 *
 * 1. Nuzzo et al. (2024), Sports Medicine — a meta-regression over 952
 *    repetitions-to-failure tests from 7289 individuals across 269 studies.
 *    Exercise type was the only moderator that meaningfully shifted the
 *    reps~%1RM relationship; sex, age and training status did not. The bench
 *    press and the leg press differed enough from everything else to get their
 *    own tables, and every other exercise is covered by the general model.
 *    Bench press point estimates: 4 reps at 90% 1RM, 8 at 80%, 11 at 70%.
 *    Leg press runs higher across the whole loading spectrum, roughly 13 reps
 *    at 80% 1RM.
 *
 * 2. LeSuer et al. (1997), J Strength Cond Res 11(4):211-213 — tested seven
 *    prediction equations against measured 1RMs in the bench press, squat and
 *    deadlift. Every equation significantly underestimated the deadlift.
 *    Errors stayed within about 3% for sets of 2-10 reps.
 *
 * The correction is deliberately conservative: `repFactor` is 1 wherever the
 * research offers no separate model, so only the leg press — the one exercise
 * with a distinct published table — is rescaled. Anything else would be
 * inventing coefficients the literature does not support.
 */

export type ExerciseId =
  | 'bench-press'
  | 'squat'
  | 'deadlift'
  | 'leg-press'
  | 'overhead-press'
  | 'barbell-row'
  | 'biceps-curl';

/** Which of the two formulas the validation work favours for this lift. */
export type PreferredFormula = 'epley' | 'brzycki' | 'both';

export interface Exercise {
  id: ExerciseId;
  name: string;
  /** Muscle group shown under the name. */
  group: string;
  /**
   * Scales the repetitions before they enter Epley/Brzycki.
   *
   * Both formulas were derived and validated largely on the bench press, so
   * the bench is the baseline at 1.0. An exercise that sustains more reps at
   * the same relative load would otherwise inflate the estimate, so its reps
   * are scaled down by the ratio of the published point estimates.
   */
  repFactor: number;
  /** Plain-language basis for `repFactor`, shown in the app. */
  factorNote: string;
  preferredFormula: PreferredFormula;
  /** What the validation studies say about accuracy on this lift. */
  accuracyNote: string;
}

/**
 * Leg press: 8 reps at 80% 1RM for the bench press versus roughly 13 for the
 * leg press (Nuzzo et al. 2024). The ratio rescales leg-press reps onto the
 * bench-calibrated scale the formulas expect.
 */
const LEG_PRESS_FACTOR = 8 / 13;

export const EXERCISES: Exercise[] = [
  {
    id: 'bench-press',
    name: 'Жим лёжа',
    group: 'Грудь, трицепс',
    repFactor: 1,
    factorNote:
      'Базовое упражнение: обе формулы выведены и проверены прежде всего на жиме лёжа.',
    preferredFormula: 'both',
    accuracyNote:
      'Самый изученный вариант. При 2–10 повторах обе формулы держат погрешность около 3% (LeSuer, 1997).',
  },
  {
    id: 'squat',
    name: 'Присед со штангой',
    group: 'Ноги, ягодицы',
    repFactor: 1,
    factorNote:
      'Отдельной модели нет: приседу соответствует общая таблица Nuzzo (2024).',
    preferredFormula: 'epley',
    accuracyNote:
      'В приседе формула Эпли показала меньшую погрешность, чем Бржицки (LeSuer, 1997).',
  },
  {
    id: 'deadlift',
    name: 'Становая тяга',
    group: 'Спина, ноги',
    repFactor: 1,
    factorNote:
      'Отдельной модели нет: становой соответствует общая таблица Nuzzo (2024).',
    preferredFormula: 'both',
    accuracyNote:
      'Осторожно: все семь проверенных формул значимо занижали реальный максимум в становой (LeSuer, 1997). Ваш 1ПМ, скорее всего, выше расчётного.',
  },
  {
    id: 'leg-press',
    name: 'Жим ногами',
    group: 'Ноги',
    repFactor: LEG_PRESS_FACTOR,
    factorNote:
      'Повторы масштабируются: при 80% 1ПМ в жиме ногами делают около 13 повторов против 8 в жиме лёжа (Nuzzo, 2024).',
    preferredFormula: 'both',
    accuracyNote:
      'Без поправки формулы сильно завышают максимум — в жиме ногами при той же доле веса выполняется заметно больше повторов.',
  },
  {
    id: 'overhead-press',
    name: 'Жим стоя',
    group: 'Плечи, трицепс',
    repFactor: 1,
    factorNote:
      'Отдельной модели нет: применяется общая таблица Nuzzo (2024).',
    preferredFormula: 'both',
    accuracyNote:
      'Прямых валидационных данных мало. Держитесь диапазона до 10 повторов.',
  },
  {
    id: 'barbell-row',
    name: 'Тяга в наклоне',
    group: 'Спина',
    repFactor: 1,
    factorNote:
      'Отдельной модели нет: применяется общая таблица Nuzzo (2024).',
    preferredFormula: 'both',
    accuracyNote:
      'Прямых валидационных данных мало. Техника сильно влияет на число повторов.',
  },
  {
    id: 'biceps-curl',
    name: 'Подъём на бицепс',
    group: 'Бицепс',
    repFactor: 1,
    factorNote:
      'Отдельной модели нет: применяется общая таблица Nuzzo (2024).',
    preferredFormula: 'both',
    accuracyNote:
      'Малая мышечная группа: повторов при той же доле веса обычно меньше, чем в приседе (Shimano, 2006), поэтому оценка скорее осторожная.',
  },
];

export const DEFAULT_EXERCISE_ID: ExerciseId = 'bench-press';

export function getExercise(id: ExerciseId): Exercise {
  const found = EXERCISES.find((exercise) => exercise.id === id);
  if (!found) throw new Error(`Unknown exercise: ${id}`);
  return found;
}

/**
 * Between-individual spread reported by Nuzzo et al. (2024): about 2.51 reps
 * of standard deviation at 80% 1RM. Used to show an honest range around the
 * point estimate rather than a single falsely precise number.
 */
export const REP_SD_AT_80_PERCENT = 2.51;

export interface Source {
  label: string;
  detail: string;
  url: string;
}

export const SOURCES: Source[] = [
  {
    label: 'Nuzzo et al., 2024',
    detail:
      'Maximal Number of Repetitions at Percentages of the One Repetition Maximum. Sports Medicine. Мета-регрессия: 952 теста, 7289 участников, 269 исследований.',
    url: 'https://link.springer.com/article/10.1007/s40279-023-01937-7',
  },
  {
    label: 'LeSuer et al., 1997',
    detail:
      'The Accuracy of Prediction Equations for Estimating 1-RM Performance in the Bench Press, Squat, and Deadlift. J Strength Cond Res 11(4):211-213.',
    url: 'https://journals.lww.com/nsca-jscr/abstract/1997/11000/the_accuracy_of_prediction_equations_for.1.aspx',
  },
  {
    label: 'Shimano et al., 2006',
    detail:
      'Relationship between the number of repetitions and selected percentages of 1RM in free weight exercises in trained and untrained men. J Strength Cond Res.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/17149984/',
  },
];
