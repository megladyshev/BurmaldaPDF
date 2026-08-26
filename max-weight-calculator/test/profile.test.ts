import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  ELITE_BENCHMARK,
  EMPTY_PROFILE,
  benchmarkShare,
  bmi,
  dotsScore,
  mccullochFactor,
  normalise,
} from '../src/profile.ts';

test('dots divides out the heavier lifter advantage', () => {
  // Same lift, different body masses: the lighter lifter scores higher.
  const light = dotsScore(150, 70, 'male');
  const heavy = dotsScore(150, 110, 'male');

  assert.ok(light !== null && heavy !== null);
  assert.ok(light > heavy);
});

test('dots reproduces the published polynomial', () => {
  // P(100) for men = 812.3269 by hand from the coefficients.
  const score = dotsScore(500, 100, 'male');
  assert.ok(score !== null);
  assert.ok(
    Math.abs(score - (500 * 500) / 812.3269) < 0.01,
    `unexpected score ${score}`,
  );
});

test('dots uses a separate curve for women', () => {
  const male = dotsScore(100, 70, 'male');
  const female = dotsScore(100, 70, 'female');

  assert.ok(male !== null && female !== null);
  assert.notEqual(male, female);
});

test('dots clamps body masses outside the fitted range', () => {
  // Below the fitted floor the polynomial stops being meaningful, so a
  // 30 kg input must behave like the 40 kg floor rather than blow up.
  assert.equal(dotsScore(100, 30, 'male'), dotsScore(100, 40, 'male'));
  assert.equal(dotsScore(100, 400, 'male'), dotsScore(100, 210, 'male'));
});

test('mcculloch is flat below 40 and climbs after', () => {
  assert.equal(mccullochFactor(20), 1);
  assert.equal(mccullochFactor(39), 1);
  assert.equal(mccullochFactor(40), 1);

  assert.equal(mccullochFactor(50), 1.13);
  assert.equal(mccullochFactor(60), 1.34);
  assert.equal(mccullochFactor(70), 1.645);
});

test('mcculloch interpolates between the sparse entries above 60', () => {
  // Midway between 60 (1.340) and 65 (1.511).
  const at62Point5 = mccullochFactor(62.5);
  assert.ok(Math.abs(at62Point5 - (1.34 + 1.511) / 2) < 1e-9);

  // Monotonic all the way up.
  for (let age = 41; age <= 95; age++) {
    assert.ok(
      mccullochFactor(age) >= mccullochFactor(age - 1),
      `factor dipped at ${age}`,
    );
  }
});

test('mcculloch saturates at the top of the table', () => {
  assert.equal(mccullochFactor(90), 2.549);
  assert.equal(mccullochFactor(120), 2.549);
});

test('bmi follows the standard definition', () => {
  assert.equal(bmi(80, 200), 20);
  assert.ok(Math.abs(bmi(80, 180)! - 24.69) < 0.01);
  assert.equal(bmi(80, 0), null);
});

test('normalise degrades gracefully on an empty profile', () => {
  const result = normalise(120, EMPTY_PROFILE, 'bench-press');

  assert.equal(result.relative, null);
  assert.equal(result.dots, null);
  assert.equal(result.ageAdjustedDots, null);
  assert.equal(result.bmi, null);
  assert.equal(result.ageFactor, 1);
});

test('normalise fills in what the profile supports', () => {
  const result = normalise(120, {
    sex: 'male',
    age: 30,
    bodyweight: 80,
    height: 180,
  }, 'bench-press');

  assert.equal(result.relative, 1.5);
  assert.ok(result.dots !== null);
  assert.ok(result.bmi !== null);
  // Under 40 there is no age adjustment to show.
  assert.equal(result.ageFactor, 1);
  assert.equal(result.ageAdjustedDots, null);
});

test('normalise applies the age coefficient for masters lifters', () => {
  const result = normalise(120, {
    sex: 'male',
    age: 50,
    bodyweight: 80,
    height: 180,
  }, 'bench-press');

  assert.equal(result.ageFactor, 1.13);
  assert.ok(result.dots !== null && result.ageAdjustedDots !== null);
  assert.ok(Math.abs(result.ageAdjustedDots - result.dots * 1.13) < 1e-9);
});

test('bodyweight alone is enough for the relative figure', () => {
  const result = normalise(120, {
    sex: 'female',
    age: null,
    bodyweight: 60,
    height: null,
  }, 'bench-press');

  assert.equal(result.relative, 2);
  assert.ok(result.dots !== null);
  assert.equal(result.bmi, null);
});

test('benchmarks exist only for the three competition lifts', () => {
  assert.deepEqual(Object.keys(ELITE_BENCHMARK).sort(), [
    'bench-press',
    'deadlift',
    'squat',
  ]);
  // Men's published 90th-percentile values, in multiples of body mass.
  assert.equal(ELITE_BENCHMARK['bench-press']!.male, 1.95);
  assert.equal(ELITE_BENCHMARK.squat!.male, 2.83);
  assert.equal(ELITE_BENCHMARK.deadlift!.male, 3.25);
});

test('benchmark share measures against the right sex and lift', () => {
  // A man benching exactly the benchmark sits at 100%.
  assert.equal(benchmarkShare(1.95, 'bench-press', 'male'), 1);
  assert.equal(benchmarkShare(1.35, 'bench-press', 'female'), 1);

  // Half the benchmark is half the share.
  const half = benchmarkShare(1.625, 'deadlift', 'male');
  assert.ok(half !== null && Math.abs(half - 0.5) < 1e-9);
});

test('exercises without published norms report no benchmark', () => {
  assert.equal(benchmarkShare(1.5, 'leg-press', 'male'), null);
  assert.equal(benchmarkShare(1.5, 'biceps-curl', 'female'), null);

  const result = normalise(120, {
    sex: 'male',
    age: 30,
    bodyweight: 80,
    height: 180,
  }, 'leg-press');
  assert.equal(result.benchmark, null);
  assert.equal(result.benchmarkShare, null);
  // The rest of the normalisation still works.
  assert.equal(result.relative, 1.5);
});

test('normalise carries the benchmark through for a competition lift', () => {
  const result = normalise(156, {
    sex: 'male',
    age: 30,
    bodyweight: 80,
    height: 180,
  }, 'bench-press');

  assert.equal(result.relative, 1.95);
  assert.equal(result.benchmark, 1.95);
  assert.ok(result.benchmarkShare !== null);
  assert.ok(Math.abs(result.benchmarkShare - 1) < 1e-9);
});

test('benchmark share needs a bodyweight', () => {
  const result = normalise(120, {
    sex: 'male',
    age: 30,
    bodyweight: null,
    height: 180,
  }, 'squat');

  assert.equal(result.benchmarkShare, null);
  // The benchmark itself is still reported, so the UI can name the target.
  assert.equal(result.benchmark, 2.83);
});
