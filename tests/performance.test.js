import assert from 'node:assert/strict';
import { test } from 'node:test';
import { applyCurve, arpPattern, chordFor, snapToScale, stepMs } from '../src/modes/performance.js';

test('arpeggiator modes give the order from the manuals', () => {
  const held = [64, 60, 67];
  assert.deepEqual(arpPattern(held, { mode: 'up', octaves: 1 }), [60, 64, 67]);
  assert.deepEqual(arpPattern(held, { mode: 'down', octaves: 1 }), [67, 64, 60]);
  assert.deepEqual(arpPattern(held, { mode: 'incl', octaves: 1 }), [60, 64, 67, 67, 64, 60]);
  assert.deepEqual(arpPattern(held, { mode: 'excl', octaves: 1 }), [60, 64, 67, 64]);
  assert.deepEqual(arpPattern(held, { mode: 'order', octaves: 1 }), [64, 60, 67]);
  assert.deepEqual(arpPattern(held, { mode: 'repeat', octaves: 1 }), [[60, 64, 67]]);
  assert.deepEqual(arpPattern([60], { mode: 'up', octaves: 3 }), [60, 72, 84]);
});

test('scale mode moves a wrong note to the closest scale note', () => {
  assert.equal(snapToScale(61, 0, 'major'), 60); // C# -> C (ties go down)
  assert.equal(snapToScale(66, 0, 'major'), 65); // F# -> F
  assert.equal(snapToScale(64, 0, 'minor'), 63); // E -> Eb in C minor
  assert.equal(snapToScale(62, 0, 'major'), 62);
});

test('chord mode builds the chords of both keyboards', () => {
  assert.deepEqual(chordFor(60, { mode: 'fixed', quality: 'major', type: 'triad' }), [60, 64, 67]);
  assert.deepEqual(chordFor(60, { mode: 'fixed', quality: 'minor', type: '7th' }), [60, 63, 67, 70]);
  assert.deepEqual(chordFor(60, { mode: 'fixed', quality: 'major', type: '9th' }), [60, 64, 67, 71, 74]);
  // SMK-25 smart chord in C major: D gives D minor, G gives G7 with a 7th
  assert.deepEqual(chordFor(62, { mode: 'key', base: 0, minor: false, type: 'triad' }), [62, 65, 69]);
  assert.deepEqual(chordFor(67, { mode: 'key', base: 0, minor: false, type: '7th' }), [67, 71, 74, 77]);
});

test('step length follows tempo and rate, with triplets', () => {
  assert.equal(stepMs(120, '1/4'), 500);
  assert.equal(stepMs(120, '1/8'), 250);
  assert.ok(Math.abs(stepMs(120, '1/8T') - 166.67) < 0.01);
});

test('velocity curve 4 always gives full velocity', () => {
  assert.equal(applyCurve(10, 4), 127);
  assert.equal(applyCurve(64, 1), 64);
  assert.ok(applyCurve(40, 3) > 40);
});

test('with Latch on, the ARP button does not turn the arpeggiator off', async () => {
  const { pressButton } = await import('../src/modes/buttons.js');
  const { setMode, state } = await import('../src/modes/performance.js');
  setMode('arp', { on: true, latch: true });
  pressButton('ARP');
  assert.equal(state.arp.on, true);
  setMode('arp', { latch: false });
  pressButton('ARP');
  assert.equal(state.arp.on, false);
});
