import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  brzycki,
  brzyckiWeightForReps,
  epley,
  epleyWeightForReps,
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
