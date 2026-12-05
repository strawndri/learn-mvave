import { events } from '../utils/events.js';
import { readStored, writeStored } from '../utils/storage.js';

/**
 * MIDI learn: any setting of the site can follow a control of the real keyboard.
 * In learn mode the player clicks a setting on screen, then moves a knob or a fader (a CC) or hits
 * a pad (a note on the drum channel). From then on that control changes that setting, also after
 * a reload. The keys never take part, so nothing stops playing notes.
 *
 * A setting is a "target", registered by id with what it is and how to read and write it:
 *   range    { min, max, step = 1 }   a knob or fader sweeps the range; a pad steps up and wraps
 *   toggle                            a knob or fader turns it on past the middle; a pad flips it
 *   select   { options() }            a knob or fader picks across the list; a pad picks the next one
 *   action   { run() }                a pad, or a knob or fader passing the middle, runs it once
 * Elements on screen point at a target with `data-learn="<id>"`; the playground draws the badges.
 *
 * Events: 'learn:change' when learn mode, the armed target or a binding changes.
 */

const STORAGE_KEY = 'midi-learn';
const MIDDLE = 64;

const targets = new Map();
// "cc:<channel>:<number>" or "note:<channel>:<number>" -> target id
let bindings = readStored(STORAGE_KEY, {});
if (!bindings || typeof bindings !== 'object') bindings = {};
let learning = false;
let armed = null;
// Last value seen from each CC, so a toggle or an action reacts when the control passes the middle.
const lastValues = new Map();

const changed = () => events.emit('learn:change');
const save = () => writeStored(STORAGE_KEY, bindings);

/** Add a setting that can be learned. Returns a function that removes it again. */
export function registerTarget(id, target) {
  targets.set(id, target);
  return () => { if (targets.get(id) === target) targets.delete(id); };
}

export const isLearning = () => learning;
export const getArmed = () => armed;

export function setLearning(on) {
  learning = Boolean(on);
  armed = null;
  changed();
}

/** Wait for a control for this target; clicking the armed target again takes its control away. */
export function arm(id) {
  if (armed === id) {
    unbind(id);
    armed = null;
  } else {
    armed = id;
  }
  changed();
}

/** The control bound to a target, or null. */
export function sourceFor(id) {
  return Object.keys(bindings).find((key) => bindings[key] === id) ?? null;
}

export function unbind(id) {
  for (const key of Object.keys(bindings)) if (bindings[key] === id) delete bindings[key];
  save();
  changed();
}

export function clearBindings() {
  bindings = {};
  save();
  changed();
}

/** A short name for a control: "CC 21" or "pad 5" (pads count from the first drum note). */
export function describeSource(key, firstPadNote = 36) {
  const [kind, , number] = key.split(':');
  return kind === 'cc' ? `CC ${number}` : `pad ${Number(number) - firstPadNote + 1}`;
}

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

/** What a control does to a target. `value` is 0..127; `press` is a pad hit. */
export function applyToTarget(target, { value = 127, press = false, before = null }) {
  const crossedUp = press || (value >= MIDDLE && (before === null || before < MIDDLE));
  if (target.kind === 'action') {
    if (crossedUp) target.run();
    return;
  }
  if (target.kind === 'toggle') {
    if (press) target.write(!target.read());
    else if ((value >= MIDDLE) !== Boolean(target.read())) target.write(value >= MIDDLE);
    return;
  }
  if (target.kind === 'select') {
    const options = target.options();
    if (!options.length) return;
    if (press) {
      const index = options.findIndex((option) => String(option) === String(target.read()));
      target.write(options[(index + 1) % options.length]);
    } else {
      const option = options[clamp(Math.floor((value / 128) * options.length), 0, options.length - 1)];
      if (String(option) !== String(target.read())) target.write(option);
    }
    return;
  }
  // range
  const step = target.step ?? 1;
  if (press) {
    const next = target.read() + step;
    target.write(next > target.max + 1e-9 ? target.min : next);
    return;
  }
  const raw = target.min + (value / 127) * (target.max - target.min);
  const next = clamp(Math.round(raw / step) * step, target.min, target.max);
  if (next !== target.read()) target.write(next);
}

/**
 * Called by midi-input.js for every CC and every pad note. Returns true when the message was used
 * here (learned, or sent to a bound setting), so the keyboard's normal handling skips it.
 *   message: { kind: 'cc' | 'note' | 'noteoff', channel, number, value }
 */
export function handleLearnMessage({ kind, channel, number, value }) {
  const key = `${kind === 'cc' ? 'cc' : 'note'}:${channel}:${number}`;
  const before = lastValues.get(key) ?? null;
  if (kind === 'cc') lastValues.set(key, value);

  if (learning && armed && kind !== 'noteoff') {
    // One control per setting and one setting per control: drop the old pairs first.
    for (const old of Object.keys(bindings)) if (bindings[old] === armed) delete bindings[old];
    bindings[key] = armed;
    armed = null;
    save();
    changed();
    return true;
  }

  const target = targets.get(bindings[key]);
  if (!target) return false;
  if (kind === 'noteoff') return true; // the pad's hit was used, so its release is too
  applyToTarget(target, kind === 'cc' ? { value, before } : { press: true });
  return true;
}
