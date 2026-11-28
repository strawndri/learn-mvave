import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MODE_PANELS } from '../src/content/en/mode-panels-text.js';
import { ARP_MODES, CHORD_QUALITIES, CHORD_TYPES, SCALE_TYPES } from '../src/modes/performance.js';
import { TAP_RESET_MS, addTap } from '../src/modes/tap-tempo.js';

test('one tap gives no tempo', () => {
  assert.deepEqual(addTap([], 1000), { taps: [1000], bpm: null });
});

test('taps 500 ms apart give 120 bpm', () => {
  let taps = [];
  let bpm = null;
  for (const time of [0, 500, 1000, 1500]) ({ taps, bpm } = addTap(taps, time));
  assert.equal(bpm, 120);
});

test('only the last six taps count', () => {
  let taps = [];
  for (let i = 0; i < 4; i++) taps = addTap(taps, i * 1000).taps; // 60 bpm
  let result;
  for (let i = 0; i < 6; i++) result = addTap(taps = result?.taps ?? taps, 4000 + i * 400); // 150 bpm
  assert.equal(result.taps.length, 6);
  assert.equal(result.bpm, 150);
});

test('a long pause starts a new count and the input is not changed', () => {
  const before = [0, 500];
  const result = addTap(before, 500 + TAP_RESET_MS + 1);
  assert.deepEqual(before, [0, 500]);
  assert.equal(result.taps.length, 1);
  assert.equal(result.bpm, null);
});

test('the tempo stays between 30 and 300', () => {
  assert.equal(addTap([0], 50).bpm, 300);
  assert.equal(addTap([0], 1900).bpm, 32);
  assert.equal(addTap([0], TAP_RESET_MS).bpm, 30);
});

test('panel text covers every mode the panels offer', () => {
  for (const mode of ARP_MODES) assert.equal(MODE_PANELS.arp.modes[mode].length, 2, mode);
  for (const type of Object.keys(SCALE_TYPES)) assert.ok(MODE_PANELS.scaleChord.scaleTypes[type], type);
  for (const quality of Object.keys(CHORD_QUALITIES)) assert.ok(MODE_PANELS.scaleChord.quality[quality], quality);
  for (const type of CHORD_TYPES) assert.ok(MODE_PANELS.scaleChord.chordTypes[type], type);
});

test('panel text has no dashes in prose', () => {
  const lines = [];
  (function walk(value) {
    if (typeof value === 'string') lines.push(value);
    else if (value && typeof value === 'object') Object.values(value).forEach(walk);
  })(MODE_PANELS);
  for (const line of lines) assert.ok(!/—|--/.test(line), line);
});
