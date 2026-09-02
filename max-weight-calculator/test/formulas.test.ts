import assert from 'node:assert/strict';
import { test } from 'node:test';

import { EXERCISES, REP_SD_AT_80_PERCENT, getExercise } from '../src/exercises.ts';
import {
  MAX_REPS,
  brzycki,
  brzyckiWeightForReps,
  epley,
  epleyWeightForReps,
  estimate,
  isValidInput,
  marzagao,
  marzagaoWeightForReps,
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

test('every exercise carries a note explaining its handling', () => {
  for (const exercise of EXERCISES) {
    assert.ok(exercise.name.length > 0);
    assert.ok(exercise.note.length > 0);
  }
});

test('marzagao reproduces the published equation', () => {
  // 225 lb for 5 reps, computed by hand from
  // 1RM = w * (1 + (r-1)^0.85 / (-2.55 + 4.58*ln(w))) with w in pounds.
  const KG_PER_LB = 0.45359237;
  const lb = marzagao(225 * KG_PER_LB, 5) / KG_PER_LB;
  assert.ok(Math.abs(lb - 257.9) < 0.5, `expected ~257.9 lb, got ${lb.toFixed(1)}`);
});

test('marzagao returns the working weight at one rep', () => {
  // (1 - 1)^0.85 is zero, so the conversion term vanishes.
  assert.equal(round(marzagao(100, 1)), 100);
  assert.equal(round(marzagao(62.5, 1)), 62.5);
});

test('marzagao lands between the classical pair for a typical set', () => {
  const w = 100;
  const r = 5;
  const m = marzagao(w, r);
  assert.ok(m < epley(w, r), 'should sit below Epley');
  assert.ok(m > brzycki(w, r), 'should sit above Brzycki');
});

test('marzagao rises with reps and with weight', () => {
  for (let r = 2; r <= MAX_REPS; r++) {
    assert.ok(marzagao(100, r) > marzagao(100, r - 1));
  }
  assert.ok(marzagao(120, 5) > marzagao(100, 5));
});

test('marzagao guards against a non-positive conversion factor', () => {
  // Below roughly 0.8 kg the denominator flips sign.
  assert.ok(Number.isNaN(marzagao(0.5, 5)));
});

test('the marzagao inverse round-trips', () => {
  const max = marzagao(100, 5);
  assert.ok(Math.abs(marzagaoWeightForReps(max, 5) - 100) < 0.01);

  const heavy = marzagao(180, 8);
  assert.ok(Math.abs(marzagaoWeightForReps(heavy, 8) - 180) < 0.01);
});

test('the curve carries all three series and each one falls with reps', () => {
  const curve = repCurve(100, 5);

  for (const series of [curve.marzagao, curve.epley, curve.brzycki]) {
    assert.equal(series.length, 10);
    for (let i = 1; i < series.length; i++) {
      assert.ok(series[i] < series[i - 1]);
    }
  }
  assert.equal(curve.marzagao[4], 100);
});

test('estimate brackets all three formulas inside its range', () => {
  const result = estimate(100, 5, 1, REP_SD_AT_80_PERCENT);

  for (const value of [result.marzagao, result.epley, result.brzycki]) {
    assert.ok(result.low < value);
    assert.ok(result.high > value);
  }
});

test('the rep factor leaves marzagao untouched', () => {
  const bench = estimate(100, 10, getExercise('bench-press').repFactor);
  const legPress = estimate(100, 10, getExercise('leg-press').repFactor);

  // Classical formulas are corrected...
  assert.ok(legPress.epley < bench.epley);
  assert.ok(legPress.brzycki < bench.brzycki);
  // ...but Marzagao was fitted across 388 exercises and needs no correction.
  assert.equal(legPress.marzagao, bench.marzagao);
});
