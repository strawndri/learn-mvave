import * as synth from '../audio/synth.js';
import { events } from '../utils/events.js';

/**
 * What the keyboard's own function buttons do to the notes you play, copied in the app so
 * every feature in the manuals can be tried without the real keyboard:
 *
 *   octave and transpose   OCTAVE-/OCTAVE+ (SMK-37), OCT-/OCT+ and the transpose knob (SMK-25);
 *   velocity curve         how hard a press has to be (Globe menu / KNOB-B + PAD-B);
 *   scale                  every key lands on a note of the chosen scale (SCALE, SC/CH);
 *   chord                  every key plays a whole chord (CHORD, SC/CH);
 *   arpeggiator            held keys are played one at a time (ARP);
 *   note repeat            a held pad repeats in time (NOTE REPEAT, SMK-37 only);
 *   banks                  knobs 9-16, faders 5-8, pads 17-32 (KNOB BANK, FADER BANK, KNOB-B, PAD-B).
 *
 * The order is the same as on the keyboard: octave/transpose, then scale, then chord, then the arpeggiator.
 * `note:on` events still carry the key that was pressed, so lessons and quizzes are not confused.
 *
 * Settings live in `state` and change through `setMode(group, values)`, which emits 'performance:change'.
 */

export const RATES = ['1/4', '1/4T', '1/8', '1/8T', '1/16', '1/16T', '1/32', '1/32T'];
export const ARP_MODES = ['up', 'down', 'incl', 'excl', 'random', 'order', 'repeat'];

/** Scale types of the SMK-37 Pro. The five "world" scales are examples: the manual does not list them. */
export const SCALE_TYPES = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  lydian: [0, 2, 4, 6, 7, 9, 11],
  majorPentatonic: [0, 2, 4, 7, 9],
  minorPentatonic: [0, 3, 5, 7, 10],
  world1: [0, 2, 3, 5, 7, 8, 11], // harmonic minor
  world2: [0, 1, 4, 5, 7, 8, 10], // phrygian dominant
  world3: [0, 1, 4, 5, 7, 8, 11], // double harmonic
  world4: [0, 1, 5, 7, 8], // in (Japanese)
  world5: [0, 2, 3, 6, 7, 8, 11], // Hungarian minor
};

/** Chord qualities (SMK-37 CHORD page) as semitones of the triad. */
export const CHORD_QUALITIES = {
  major: [0, 4, 7],
  minor: [0, 3, 7],
  diminished: [0, 3, 6],
  augmented: [0, 4, 8],
};

/** Extensions added on top of the triad: 7th, 9th, 11th and 13th stack on each other. */
export const CHORD_TYPES = ['triad', '7th', '9th', '11th', '13th', 'random'];

export const state = {
  octave: 0, // -3..3
  transpose: 0, // -12..12 semitones
  velocity: { keys: 1, pads: 1 }, // curve 1..4; 4 = every press at full velocity
  scale: { on: false, base: 0, type: 'major' },
  // mode 'fixed': every key plays the same chord quality (SMK-37).
  // mode 'key': every key plays the chord that fits the key of `base` major or minor (SMK-25 smart chord).
  chord: { on: false, mode: 'fixed', quality: 'major', type: 'triad', base: 0, minor: false },
  arp: { on: false, mode: 'up', octaves: 1, gate: 50, swing: 50, tempo: 120, rate: '1/8', latch: false },
  repeat: { on: false, gate: 50, swing: 50, tempo: 120, rate: '1/16', latch: false },
  banks: { knobs: 0, faders: 0, pads: 0 }, // 0 = first bank, 1 = second bank
};

/** Change one group of settings, for example setMode('arp', { on: true, mode: 'down' }). */
export function setMode(group, values) {
  if (typeof state[group] === 'object') Object.assign(state[group], values);
  else state[group] = values;
  if (group === 'octave') state.octave = clamp(state.octave, -3, 3);
  if (group === 'transpose') state.transpose = clamp(state.transpose, -12, 12);
  // Only changes that alter which notes a key plays cut the held notes; tempo, gate or a curve do not.
  if (NOTE_GROUPS.includes(group)) releaseEverything();
  if (!state.arp.on) arp.stop();
  else if (group === 'arp' && values.latch === false) arp.unlatch();
  if (!state.repeat.on || (group === 'repeat' && values.latch === false)) repeat.stopAll();
  events.emit('performance:change', { group });
}

/** Put every setting back to how the keyboard starts. */
export function resetModes() {
  for (const group of ['scale', 'chord', 'arp', 'repeat']) state[group].on = false;
  state.octave = 0;
  state.transpose = 0;
  state.banks = { knobs: 0, faders: 0, pads: 0 };
  setMode('velocity', { keys: 1, pads: 1 });
}

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const NOTE_GROUPS = ['octave', 'transpose', 'scale', 'chord', 'arp'];

/** Velocity curves: 1 is the plain response, 2 and 3 make soft presses louder, 4 is always full. */
export function applyCurve(velocity, curve) {
  if (curve >= 4) return 127;
  const exponent = [1, 1, 0.7, 0.45][curve - 1] ?? 1;
  return clamp(Math.round(127 * (velocity / 127) ** exponent), 1, 127);
}

/** The scale note closest to `midi` (ties go down), as the keyboard corrects a wrong note. */
export function snapToScale(midi, base, type) {
  const steps = SCALE_TYPES[type];
  for (let distance = 0; distance < 12; distance++) {
    for (const candidate of [midi - distance, midi + distance]) {
      if (steps.includes((((candidate - base) % 12) + 12) % 12)) return candidate;
    }
  }
  return midi;
}

const EXTENSIONS = { '7th': 1, '9th': 2, '11th': 3, '13th': 4 };

/** Notes of the chord that a key plays in chord mode. */
export function chordFor(midi, chord = state.chord) {
  const type = chord.type === 'random'
    ? CHORD_TYPES[Math.floor(Math.random() * 3)] // triad, 7th or 9th, like the SMK-25
    : chord.type;
  const extra = EXTENSIONS[type] ?? 0;

  if (chord.mode === 'key') {
    // Stack thirds of the key's scale on top of the pressed note (it is snapped into the key first).
    const steps = SCALE_TYPES[chord.minor ? 'minor' : 'major'];
    const root = snapToScale(midi, chord.base, chord.minor ? 'minor' : 'major');
    const degree = steps.indexOf((((root - chord.base) % 12) + 12) % 12);
    const octaveStart = root - steps[degree];
    return Array.from({ length: 3 + extra }, (_, i) => {
      const index = degree + i * 2;
      return octaveStart + steps[index % steps.length] + 12 * Math.floor(index / steps.length);
    });
  }

  const triad = CHORD_QUALITIES[chord.quality].map((step) => midi + step);
  const seventh = chord.quality === 'major' ? 11 : chord.quality === 'diminished' ? 9 : 10;
  const upper = [seventh, 14, 17, 21].slice(0, extra).map((step) => midi + step);
  return [...triad, ...upper];
}

/** What one key press turns into, before the arpeggiator. */
export function notesFor(midi) {
  let note = midi + state.octave * 12 + state.transpose;
  if (state.scale.on) note = snapToScale(note, state.scale.base, state.scale.type);
  const notes = state.chord.on ? chordFor(note) : [note];
  return notes.filter((n) => n >= 0 && n <= 127);
}

/** Milliseconds of one step for a tempo and a rate such as '1/8T'. */
export function stepMs(tempo, rate) {
  const [, division, triplet] = rate.match(/1\/(\d+)(T?)/);
  const quarter = 60000 / tempo;
  return (quarter * 4) / Number(division) * (triplet ? 2 / 3 : 1);
}

/** Start and end of each step with swing: every second step is pushed later (swing 50 = straight). */
const swingDelay = (index, ms, swing) => (index % 2 === 1 ? ms * 2 * (swing / 100 - 0.5) : 0);

// ---------------------------------------------------------------- sounding notes

const counts = new Map(); // midi -> how many presses keep it sounding
const heldByKey = new Map(); // pressed key -> notes it started

function sound(midi, velocity) {
  counts.set(midi, (counts.get(midi) || 0) + 1);
  synth.noteOn(midi, velocity);
}

function silence(midi) {
  const left = (counts.get(midi) || 1) - 1;
  if (left > 0) counts.set(midi, left);
  else {
    counts.delete(midi);
    synth.noteOff(midi);
  }
}

function releaseEverything() {
  heldByKey.forEach((notes) => notes.forEach(silence));
  heldByKey.clear();
}

/** A key went down: sound it as the active modes say. */
export function playKey(midi, velocity) {
  const curved = applyCurve(velocity, state.velocity.keys);
  const notes = notesFor(midi);
  if (state.arp.on) return arp.press(midi, notes, curved);
  heldByKey.get(midi)?.forEach(silence);
  heldByKey.set(midi, notes);
  notes.forEach((note) => sound(note, curved));
}

/** A key went up. */
export function releaseKey(midi) {
  if (state.arp.on) return arp.release(midi);
  heldByKey.get(midi)?.forEach(silence);
  heldByKey.delete(midi);
}

// ---------------------------------------------------------------- arpeggiator

/** The note order of one arpeggio cycle for the held notes. */
export function arpPattern(notes, { mode, octaves }) {
  const sorted = [...new Set(notes)].sort((a, b) => a - b);
  const spread = (list) => Array.from({ length: octaves }, (_, o) => list.map((n) => n + o * 12)).flat();
  const up = spread(sorted);
  switch (mode) {
    case 'down': return [...up].reverse();
    case 'incl': return [...up, ...[...up].reverse()];
    case 'excl': return up.length > 2 ? [...up, ...up.slice(1, -1).reverse()] : up;
    case 'order': return spread([...new Set(notes)]);
    case 'random': return up; // picked at random step by step
    case 'repeat': return [sorted]; // every step plays all the held notes together
    default: return up;
  }
}

const arp = (() => {
  const held = []; // { key, notes } in the order they were pressed
  let latched = false; // latch on and every key is up: the pattern keeps playing
  let timer = null;
  let index = 0;
  let velocity = 100;
  let sounding = [];

  const currentNotes = () => held.flatMap((entry) => entry.notes);

  function tick() {
    const settings = state.arp;
    const pattern = arpPattern(currentNotes(), settings);
    if (!pattern.length) return stop();
    const ms = stepMs(settings.tempo, settings.rate);
    const step = settings.mode === 'random' ? pattern[Math.floor(Math.random() * pattern.length)] : pattern[index % pattern.length];
    const notes = Array.isArray(step) ? step : [step];
    sounding.forEach(silence);
    sounding = notes;
    notes.forEach((note) => sound(note, velocity));
    events.emit('arp:step', { notes });
    const length = ms * clamp(settings.gate, 5, 100) / 100;
    const playing = notes;
    setTimeout(() => {
      if (sounding === playing) {
        playing.forEach(silence);
        sounding = [];
      }
    }, length);
    index += 1;
    timer = setTimeout(tick, ms + swingDelay(index, ms, settings.swing) - swingDelay(index - 1, ms, settings.swing));
  }

  function stop() {
    clearTimeout(timer);
    timer = null;
    sounding.forEach(silence);
    sounding = [];
    held.length = 0;
    latched = false;
    index = 0;
  }

  return {
    press(key, notes, pressVelocity) {
      if (latched) { // a new chord after letting go replaces the latched one
        held.length = 0;
        latched = false;
        index = 0;
      }
      velocity = pressVelocity;
      held.push({ key, notes, down: true });
      if (!timer) tick();
    },
    release(key) {
      const entry = held.find((item) => item.key === key && item.down);
      if (!entry) return;
      if (state.arp.latch) {
        entry.down = false;
        if (held.every((item) => !item.down)) latched = true;
        return;
      }
      held.splice(held.indexOf(entry), 1);
      if (!held.length) stop();
    },
    /** Latch was turned off: drop the keys that are already up, and stop if none is held. */
    unlatch() {
      latched = false;
      for (let i = held.length - 1; i >= 0; i--) if (!held[i].down) held.splice(i, 1);
      if (!held.length) stop();
    },
    stop,
  };
})();

// ---------------------------------------------------------------- note repeat (pads)

const repeat = (() => {
  const running = new Map(); // pad index -> { timer, down }

  function start(index, velocity, playPad) {
    const settings = state.repeat;
    let count = 0;
    const entry = { down: true, timer: null };
    const tick = () => {
      const ms = stepMs(settings.tempo, settings.rate);
      playPad(index, velocity, ms * clamp(settings.gate, 5, 100) / 100);
      count += 1;
      entry.timer = setTimeout(tick, ms + swingDelay(count, ms, settings.swing) - swingDelay(count - 1, ms, settings.swing));
    };
    running.set(index, entry);
    tick();
  }

  function stop(index) {
    const entry = running.get(index);
    if (!entry) return;
    clearTimeout(entry.timer);
    running.delete(index);
  }

  return {
    down(index, velocity, playPad) {
      if (running.has(index)) { // with latch, pressing a repeating pad again stops it
        stop(index);
        if (state.repeat.latch) return;
      }
      start(index, velocity, playPad);
    },
    up(index) {
      if (!state.repeat.latch) stop(index);
    },
    stopAll() {
      [...running.keys()].forEach(stop);
    },
  };
})();

/** A pad went down. `playPad(index, velocity, ms)` makes one hit. Returns the velocity used. */
export function padDown(index, velocity, playPad) {
  const curved = applyCurve(velocity, state.velocity.pads);
  if (state.repeat.on) repeat.down(index, curved, playPad);
  else playPad(index, curved);
  return curved;
}

export function padUp(index) {
  if (state.repeat.on) repeat.up(index);
}

/** Stop the arpeggiator and every repeating pad (for example when a page is left). */
export function stopModes() {
  arp.stop();
  repeat.stopAll();
  releaseEverything();
}
