import assert from 'node:assert/strict';
import { test } from 'node:test';
import { applyToTarget, arm, clearBindings, describeSource, handleLearnMessage, registerTarget, setLearning, sourceFor } from '../src/input/midi-learn.js';

const rangeTarget = (value = 0) => {
  const target = { kind: 'range', min: -3, max: 3, step: 1, value, read: () => target.value, write: (next) => { target.value = next; } };
  return target;
};

test('a knob sweeps a range and a pad steps through it', () => {
  const target = rangeTarget();
  applyToTarget(target, { value: 0 });
  assert.equal(target.value, -3);
  applyToTarget(target, { value: 127 });
  assert.equal(target.value, 3);
  applyToTarget(target, { value: 64 });
  assert.equal(target.value, 0);
  target.value = 3;
  applyToTarget(target, { press: true });
  assert.equal(target.value, -3, 'a pad wraps around at the top');
});

test('a knob turns a toggle on past the middle and a pad flips it', () => {
  const target = { kind: 'toggle', on: false, read: () => target.on, write: (on) => { target.on = on; } };
  applyToTarget(target, { value: 100 });
  assert.equal(target.on, true);
  applyToTarget(target, { value: 10 });
  assert.equal(target.on, false);
  applyToTarget(target, { press: true });
  assert.equal(target.on, true);
});

test('a knob picks across a list and a pad picks the next item', () => {
  const target = { kind: 'select', value: 'a', options: () => ['a', 'b', 'c', 'd'], read: () => target.value, write: (next) => { target.value = next; } };
  applyToTarget(target, { value: 127 });
  assert.equal(target.value, 'd');
  applyToTarget(target, { value: 40 });
  assert.equal(target.value, 'b');
  applyToTarget(target, { press: true });
  assert.equal(target.value, 'c');
});

test('an action runs once each time a knob passes the middle', () => {
  let runs = 0;
  const target = { kind: 'action', run: () => { runs += 1; } };
  applyToTarget(target, { value: 100, before: 10 });
  applyToTarget(target, { value: 110, before: 100 });
  applyToTarget(target, { value: 100, before: 20 });
  assert.equal(runs, 2);
});

test('learn mode binds the next control to the armed setting', () => {
  clearBindings();
  const target = rangeTarget();
  const remove = registerTarget('test-octave', target);
  assert.equal(handleLearnMessage({ kind: 'cc', channel: 1, number: 21, value: 127 }), false, 'nothing is bound yet');

  setLearning(true);
  arm('test-octave');
  assert.equal(handleLearnMessage({ kind: 'cc', channel: 1, number: 21, value: 0 }), true, 'the control is learned');
  assert.equal(sourceFor('test-octave'), 'cc:1:21');
  setLearning(false);

  assert.equal(handleLearnMessage({ kind: 'cc', channel: 1, number: 21, value: 127 }), true);
  assert.equal(target.value, 3);
  assert.equal(handleLearnMessage({ kind: 'cc', channel: 2, number: 21, value: 127 }), false, 'another channel is another control');

  setLearning(true);
  arm('test-octave');
  handleLearnMessage({ kind: 'note', channel: 10, number: 40, value: 100 });
  assert.equal(sourceFor('test-octave'), 'note:10:40', 'a new control replaces the old one');
  assert.equal(handleLearnMessage({ kind: 'cc', channel: 1, number: 21, value: 0 }), false);
  arm('test-octave');
  arm('test-octave');
  assert.equal(sourceFor('test-octave'), null, 'clicking the armed setting again removes its control');
  setLearning(false);
  remove();
  clearBindings();
});

test('controls get short names', () => {
  assert.equal(describeSource('cc:1:21'), 'CC 21');
  assert.equal(describeSource('note:10:40'), 'pad 5');
});
