import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lessonsFor } from '../src/app/catalog.js';
import { levelOf, orderPath } from '../src/app/path.js';
import { LESSONS, MODULES } from '../src/content/index.js';

const BEGINNER = { played: 'none', reads: 'no', theory: 'nothing', mvave: 'no' };
const EXPERT = { played: 'plays', reads: 'well', theory: 'well', mvave: 'yes' };

const path = (profile) => orderPath(lessonsFor('smk37'), MODULES, profile);
const ids = (profile) => path(profile).lessons.map((lesson) => lesson.id);

test('the level comes from the music questions only', () => {
  assert.equal(levelOf(null), null);
  assert.equal(levelOf({ mvave: 'yes' }), null);
  assert.equal(levelOf(BEGINNER), 'beginner');
  assert.equal(levelOf({ played: 'little', reads: 'little', theory: 'basics' }), 'intermediate');
  assert.equal(levelOf(EXPERT), 'experienced');
});

test('without answers the lessons keep their order and the introduction is hidden', () => {
  const expected = lessonsFor('smk37').filter((lesson) => !lesson.profiles).map((lesson) => lesson.id);
  assert.deepEqual(ids(null), expected);
});

test('a beginner starts with the introduction, and the order is the teaching order', () => {
  assert.equal(ids(BEGINNER)[0], 'midi-basics');
  assert.ok(ids(BEGINNER).indexOf('chords') < ids(BEGINNER).indexOf('arpeggiator'));
});

test('an experienced player meets the features before the basics, which become a review', () => {
  const order = ids(EXPERT);
  assert.ok(!order.includes('midi-basics'));
  assert.ok(order.indexOf('arpeggiator') < order.indexOf('chords'));
  const { review } = path(EXPERT);
  assert.ok(review.has('chords') && review.has('device') && review.has('connect'));
  assert.ok(!review.has('arpeggiator'));
});

test('someone who used an M-VAVE has the keyboard lessons last in their module', () => {
  const order = ids({ ...BEGINNER, mvave: 'yes' });
  const features = order.filter((id) => LESSONS.find((lesson) => lesson.id === id).module === 'features');
  assert.equal(features.at(-1), 'connect');
  assert.ok(order.indexOf('start') < order.indexOf('device'));
});

test('every profile keeps every lesson, once, and every module', () => {
  for (const profile of [null, BEGINNER, EXPERT, { played: 'little', reads: 'little', theory: 'basics' }]) {
    const result = path(profile);
    const shown = result.lessons.map((lesson) => lesson.id);
    assert.equal(new Set(shown).size, shown.length);
    const hidden = LESSONS.filter((lesson) => !shown.includes(lesson.id));
    for (const lesson of hidden) assert.ok(lesson.profiles, `${lesson.id} was hidden without a reason`);
    assert.equal(result.modules.length, MODULES.length);
  }
});
