import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  EXERCISES,
  REP_SD_AT_80_PERCENT,
  getExercise,
} from '../src/exercises.ts';
import {
  brzycki,
  brzyckiWeightForReps,
  epley,
  epleyWeightForReps,
  estimate,
  isValidInput,
  repCurve,
  round,
} from '../src/formulas.ts';

test('epley matches the published formula', () => {
  assert.equal(round(epley(100, 5)), 116.7);
  // A single rep is already the max.
  assert.equal(epley(120, 0), 120);
});

test('brzycki matches the published formula', () => {
  assert.equal(round(brzycki(100, 5)), 112.5);
  assert.equal(round(brzycki(120, 1)), 120);
});

test('both formulas agree that one rep equals the working weight', () => {
  assert.equal(round(brzycki(100, 1)), 100);
  // Epley is defined against a zero-rep anchor, so it overshoots slightly at 1.
  assert.equal(round(epley(100, 1)), 103.3);
});

test('inverses round-trip back to the working weight', () => {
  const max = epley(100, 5);
  assert.equal(round(epleyWeightForReps(max, 5)), 100);

  const bMax = brzycki(100, 5);
  assert.equal(round(brzyckiWeightForReps(bMax, 5)), 100);
});

test('rep curve covers 1..10 and decreases as reps rise', () => {
  const curve = repCurve(100, 5);
  assert.deepEqual(curve.reps, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);

  for (const series of [curve.epley, curve.brzycki]) {
    assert.equal(series.length, 10);
    for (let i = 1; i < series.length; i++) {
      assert.ok(series[i] < series[i - 1], 'weight must fall as reps rise');
    }
  }

  // The working set itself is reproduced at its own rep count.
  assert.equal(curve.epley[4], 100);
  assert.equal(curve.brzycki[4], 100);
});

test('input validation rejects out-of-range values', () => {
  assert.ok(isValidInput(100, 5));
  assert.ok(!isValidInput(0, 5));
  assert.ok(!isValidInput(-10, 5));
  assert.ok(!isValidInput(100, 0));
  assert.ok(!isValidInput(100, 13));
  assert.ok(!isValidInput(100, 5.5));
  assert.ok(!isValidInput(Number.NaN, 5));
});

test('the exercise rep factor only rescales the leg press', () => {
  for (const exercise of EXERCISES) {
    if (exercise.id === 'leg-press') {
      // 8 reps at 80% 1RM on the bench versus ~13 on the leg press.
      assert.equal(exercise.repFactor, 8 / 13);
    } else {
      assert.equal(exercise.repFactor, 1, `${exercise.id} must stay unscaled`);
    }
  }
});

test('the leg press correction lowers the estimate versus the bench press', () => {
  const bench = estimate(100, 10, getExercise('bench-press').repFactor);
  const legPress = estimate(100, 10, getExercise('leg-press').repFactor);

  assert.ok(legPress.epley < bench.epley);
  assert.ok(legPress.brzycki < bench.brzycki);
  // 10 reps scale to ~6.2, so Epley lands near 100 * (1 + 6.15/30).
  assert.equal(legPress.epley, 120.5);
});

test('estimate brackets both formulas inside its range', () => {
  const result = estimate(100, 5, 1, REP_SD_AT_80_PERCENT);

  assert.ok(result.low < result.epley);
  assert.ok(result.low < result.brzycki);
  assert.ok(result.high > result.epley);
  assert.ok(result.high > result.brzycki);
});

test('a zero spread collapses the range onto the two estimates', () => {
  const result = estimate(100, 5, 1, 0);

  assert.equal(result.low, Math.min(result.epley, result.brzycki));
  assert.equal(result.high, Math.max(result.epley, result.brzycki));
});

test('the scaled rep curve still falls as reps rise', () => {
  const curve = repCurve(100, 5, getExercise('leg-press').repFactor);

  for (const series of [curve.epley, curve.brzycki]) {
    for (let i = 1; i < series.length; i++) {
      assert.ok(series[i] < series[i - 1]);
    }
  }
  // The working set is still reproduced at its own rep count.
  assert.equal(curve.epley[4], 100);
  assert.equal(curve.brzycki[4], 100);
});

test('every exercise carries its research notes', () => {
  for (const exercise of EXERCISES) {
    assert.ok(exercise.name.length > 0);
    assert.ok(exercise.factorNote.length > 0);
    assert.ok(exercise.accuracyNote.length > 0);
  }
  // The deadlift warning is the one finding a lifter must not miss.
  assert.match(getExercise('deadlift').accuracyNote, /занижал/);
});
