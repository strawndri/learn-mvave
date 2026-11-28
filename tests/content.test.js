import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lessonsFor } from '../src/app/catalog.js';
import { LESSONS, MODULES } from '../src/content/en/lessons/index.js';
import { SONGS } from '../src/content/en/songs.js';
import { parseSong } from '../src/theory/songs.js';
import { DEVICE_IDS, DEVICES, fitToKeys } from '../src/ui/instrument/geometry.js';
import { VISUALS, WIDGETS } from '../src/widgets/index.js';

const FOCUS_GROUPS = ['keys', 'pads', 'knobs', 'wheels', 'faders', 'buttons', 'screen', null, undefined];
const TASK_TYPES = ['key', 'pad', 'control', 'wheel'];
const STEP_KEYS = ['title', 'body', 'hint', 'stage', 'task', 'widget', 'visual'];

const VARIANT_KEYS = [...STEP_KEYS, 'variants'];

/** Every step as each keyboard sees it, with variants applied. */
const allSteps = DEVICE_IDS.flatMap((device) =>
  lessonsFor(device).flatMap((lesson) => lesson.steps.map((step, index) => ({ device, lesson, step, index }))));

test('lessons have unique ids and belong to a known module', () => {
  const ids = LESSONS.map((lesson) => lesson.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const lesson of LESSONS) {
    assert.ok(MODULES.some((module) => module.id === lesson.module), `${lesson.id}: unknown module`);
    assert.ok(lesson.steps.length > 0, `${lesson.id}: no steps`);
  }
});

test('every step uses known keys, widgets, visuals, tasks and focus groups', () => {
  for (const { device, lesson, step, index } of allSteps) {
    const where = `${device}: ${lesson.id} step ${index + 1}`;
    assert.ok(step.title, `${where}: missing title`);
    for (const key of Object.keys(step)) assert.ok(STEP_KEYS.includes(key), `${where}: unknown key ${key}`);
    assert.ok(!(step.widget && step.visual), `${where}: has both a widget and a visual`);
    if (step.widget) assert.ok(WIDGETS[step.widget.name], `${where}: unknown widget ${step.widget.name}`);
    if (step.visual) assert.ok(VISUALS[step.visual.name], `${where}: unknown visual ${step.visual.name}`);
    if (step.task) assert.ok(TASK_TYPES.includes(step.task.type), `${where}: unknown task ${step.task.type}`);
    if (step.stage) assert.ok(FOCUS_GROUPS.includes(step.stage.focus), `${where}: unknown focus ${step.stage.focus}`);
    assert.ok(!/<h[12]/.test(step.body || ''), `${where}: body must not contain h1/h2`);
    for (const field of ['title', 'body', 'hint']) assert.ok(!/\{\w+\}/.test(step[field] || ''), `${where}: unfilled {word} in ${field}`);
  }
});

test('variants only use known keyboards and fields, and keep the number of steps', () => {
  for (const lesson of LESSONS) {
    for (const item of [lesson, ...lesson.steps]) {
      for (const [device, fields] of Object.entries(item.variants || {})) {
        assert.ok(DEVICES[device], `${lesson.id}: unknown keyboard ${device}`);
        if (item !== lesson) for (const key of Object.keys(fields)) assert.ok(VARIANT_KEYS.includes(key), `${lesson.id}: unknown variant key ${key}`);
      }
    }
    for (const device of DEVICE_IDS) {
      const resolved = lessonsFor(device).find((item) => item.id === lesson.id);
      if (lesson.devices) assert.equal(Boolean(resolved), lesson.devices.includes(device), `${device}: ${lesson.id} shown on the wrong keyboard`);
      if (!resolved) continue;
      assert.equal(resolved.steps.length, lesson.steps.length, `${device}: ${lesson.id} changed its number of steps`);
    }
  }
});

test('no step on a keyboard points at a control that keyboard does not have', () => {
  for (const { device, lesson, step, index } of allSteps) {
    const where = `${device}: ${lesson.id} step ${index + 1}`;
    if (!DEVICES[device].faders) {
      assert.notEqual(step.stage?.focus, 'faders', `${where}: focuses on faders`);
      assert.notEqual(step.task?.group, 'faders', `${where}: asks for a fader`);
    }
  }
});

test('songs fit on every keyboard (moved by octaves when needed)', () => {
  for (const song of SONGS) {
    const notes = parseSong(song.notes);
    assert.ok(notes.length > 0, song.id);
    for (const device of Object.values(DEVICES)) {
      for (const midi of fitToKeys(notes.map((note) => note.midi), device)) {
        assert.ok(midi >= device.keys.first && midi <= device.keys.last, `${device.name}: ${song.id} note ${midi} is off the keyboard`);
      }
    }
  }
});
