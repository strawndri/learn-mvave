import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  buildTimeline, clearPattern, createPattern, eventsBetween, normalizePattern, quantizeTicks,
  recordLiveNote, setNoteLength, stepAt, stepStartMs, ticksPerStep, toggleDrumStep, toggleKeyNote,
} from '../src/modes/sequencer-core.js';

const SETTINGS = { steps: 16, tempo: 120, rate: '1/16', swing: 50, gate: 0.5 };

test('ticks per step follow the rate', () => {
  assert.equal(ticksPerStep('1/4'), 48);
  assert.equal(ticksPerStep('1/16'), 12);
  assert.equal(ticksPerStep('1/32T'), 4);
});

test('swing delays every second step and 50 is straight', () => {
  assert.equal(stepStartMs(1, 120, '1/16', 50), 125);
  assert.equal(stepStartMs(1, 120, '1/16', 75), 125 + 62.5);
  assert.equal(stepStartMs(2, 120, '1/16', 75), 250);
  assert.equal(stepAt(130, 16, 120, '1/16', 50), 1);
  assert.equal(stepAt(130, 16, 120, '1/16', 75), 0);
});

test('adding the same note twice removes it', () => {
  const pattern = createPattern();
  assert.equal(toggleKeyNote(pattern, 3, 60), true);
  toggleKeyNote(pattern, 3, 64);
  assert.deepEqual(pattern.keys[3].map((n) => n.midi), [60, 64]);
  assert.equal(toggleKeyNote(pattern, 3, 60), false);
  assert.deepEqual(pattern.keys[3].map((n) => n.midi), [64]);
});

test('a note length stays inside the loop', () => {
  const pattern = createPattern();
  toggleKeyNote(pattern, 14, 60);
  setNoteLength(pattern, 14, 60, 8, 16);
  assert.equal(pattern.keys[14][0].len, 2);
  assert.equal(setNoteLength(pattern, 0, 99, 2), false);
});

test('drum steps toggle and the timeline lists them', () => {
  const pattern = createPattern();
  assert.equal(toggleDrumStep(pattern, 0, 0), true);
  toggleDrumStep(pattern, 2, 4);
  const events = buildTimeline(pattern, 'drum', SETTINGS);
  assert.deepEqual(events.map((e) => [e.track, e.ms]), [[0, 0], [2, 500]]);
});

test('key notes turn off after the gate, longer notes after more steps', () => {
  const pattern = createPattern();
  toggleKeyNote(pattern, 0, 60);
  toggleKeyNote(pattern, 4, 62);
  setNoteLength(pattern, 4, 62, 3);
  const events = buildTimeline(pattern, 'keys', SETTINGS);
  const off60 = events.find((e) => e.type === 'off' && e.midi === 60);
  const off62 = events.find((e) => e.type === 'off' && e.midi === 62);
  assert.equal(off60.ms, 62.5);
  assert.equal(off62.ms, 500 + 2 * 125 + 62.5);
});

test('a note at the end of the loop wraps its off event', () => {
  const pattern = createPattern();
  toggleKeyNote(pattern, 15, 60);
  const events = buildTimeline(pattern, 'keys', SETTINGS);
  assert.equal(events.find((e) => e.type === 'off').ms, 15 * 125 + 62.5);
});

test('live notes snap to 1/32T and wrap inside the loop', () => {
  assert.equal(quantizeTicks(5), 4);
  assert.equal(quantizeTicks(7), 8);
  const pattern = createPattern();
  const total = 16 * 12;
  const note = recordLiveNote(pattern, { midi: 60, startTick: total + 5, endTick: total + 30 }, { total });
  assert.equal(note.start, 4);
  assert.equal(note.dur, 24);
  const raw = recordLiveNote(pattern, { midi: 62, startTick: 5, endTick: 11 }, { total, quantize: false });
  assert.equal(raw.start, 5);
  const events = buildTimeline(pattern, 'live', SETTINGS);
  assert.equal(events.filter((e) => e.type === 'on').length, 2);
});

test('eventsBetween handles the wrap at the loop end', () => {
  const timeline = [{ ms: 0 }, { ms: 100 }, { ms: 1900 }];
  assert.deepEqual(eventsBetween(timeline, 50, 150, 2000).map((e) => e.ms), [100]);
  assert.deepEqual(eventsBetween(timeline, 1850, 20, 2000).map((e) => e.ms), [1900, 0]);
});

test('normalizePattern repairs bad data and clearPattern empties', () => {
  const pattern = normalizePattern({ keys: [[{ midi: 60, len: 0 }, { midi: 'x' }]], drum: 'no', live: [{ midi: 1 }] });
  assert.deepEqual(pattern.keys[0], [{ midi: 60, len: 1 }]);
  assert.equal(pattern.live.length, 0);
  toggleDrumStep(pattern, 1, 1);
  clearPattern(pattern);
  assert.equal(pattern.drum[1][1], false);
  assert.equal(normalizePattern(null).drum.length, 16);
});
