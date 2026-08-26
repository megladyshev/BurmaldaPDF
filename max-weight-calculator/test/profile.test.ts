import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  EMPTY_PROFILE,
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
  const result = normalise(120, EMPTY_PROFILE);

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
  });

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
  });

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
  });

  assert.equal(result.relative, 2);
  assert.ok(result.dots !== null);
  assert.equal(result.bmi, null);
});
