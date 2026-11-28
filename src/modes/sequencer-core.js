import { stepMs } from './performance.js';

/**
 * The pure logic of the step sequencer (no DOM, no sound).
 *
 * A pattern keeps the data of all three modes:
 *   drum: 16 tracks, each a list of 64 booleans
 *   keys: 64 steps, each a list of { midi, len } (len = how many steps the note lasts)
 *   live: recorded notes { midi, start, dur, vel } in ticks (48 ticks per quarter note)
 */
export const MAX_STEPS = 64;
export const TRACKS = 16;
export const PATTERN_SLOTS = 8;
export const TICKS_PER_QUARTER = 48;
/** 1/32T is 4 ticks: the finest grid the live recording snaps to. */
export const LIVE_GRID = 4;

export function createPattern() {
  return {
    drum: Array.from({ length: TRACKS }, () => Array(MAX_STEPS).fill(false)),
    keys: Array.from({ length: MAX_STEPS }, () => []),
    live: [],
  };
}

/** Repair a pattern read from storage: always returns a valid pattern. */
export function normalizePattern(raw) {
  const pattern = createPattern();
  if (!raw || typeof raw !== 'object') return pattern;
  if (Array.isArray(raw.drum)) {
    for (let t = 0; t < TRACKS; t++) {
      for (let s = 0; s < MAX_STEPS; s++) pattern.drum[t][s] = Boolean(raw.drum[t]?.[s]);
    }
  }
  if (Array.isArray(raw.keys)) {
    for (let s = 0; s < MAX_STEPS; s++) {
      const notes = Array.isArray(raw.keys[s]) ? raw.keys[s] : [];
      pattern.keys[s] = notes
        .filter((n) => Number.isInteger(n?.midi) && n.midi >= 0 && n.midi <= 127)
        .map((n) => ({ midi: n.midi, len: Math.max(1, Math.min(MAX_STEPS, Math.round(n.len) || 1)) }));
    }
  }
  if (Array.isArray(raw.live)) {
    pattern.live = raw.live
      .filter((n) => Number.isInteger(n?.midi) && Number.isFinite(n.start) && Number.isFinite(n.dur))
      .map((n) => ({ midi: n.midi, start: n.start, dur: Math.max(1, n.dur), vel: n.vel || 96 }));
  }
  return pattern;
}

export function clearPattern(pattern) {
  Object.assign(pattern, createPattern());
}

/** Turn a drum step on or off; returns the new value. */
export function toggleDrumStep(pattern, track, step) {
  pattern.drum[track][step] = !pattern.drum[track][step];
  return pattern.drum[track][step];
}

export function setDrumStep(pattern, track, step, on) {
  pattern.drum[track][step] = on;
}

/** Key mode: add the note to the step, or remove it when it is already there. Returns true when added. */
export function toggleKeyNote(pattern, step, midi) {
  const notes = pattern.keys[step];
  const index = notes.findIndex((n) => n.midi === midi);
  if (index >= 0) {
    notes.splice(index, 1);
    return false;
  }
  notes.push({ midi, len: 1 });
  return true;
}

/** Add a note to a step without removing it when it exists (used while recording). */
export function addKeyNote(pattern, step, midi) {
  const notes = pattern.keys[step];
  if (!notes.some((n) => n.midi === midi)) notes.push({ midi, len: 1 });
}

/** Make a note last `len` steps (1 to the end of the loop). */
export function setNoteLength(pattern, step, midi, len, steps = MAX_STEPS) {
  const note = pattern.keys[step].find((n) => n.midi === midi);
  if (!note) return false;
  note.len = Math.max(1, Math.min(steps - step, Math.round(len)));
  return true;
}

/** Ticks of one step for a rate such as '1/16T'. */
export function ticksPerStep(rate) {
  // At 60 bpm a quarter note lasts 1000 ms.
  return Math.round((stepMs(60, rate) / 1000) * TICKS_PER_QUARTER);
}

export const loopTicks = (steps, rate) => steps * ticksPerStep(rate);
export const loopMs = (steps, tempo, rate) => steps * stepMs(tempo, rate);

/** Where a step starts, in ms from the loop start. Swing delays every second step (50 = straight). */
export function stepStartMs(step, tempo, rate, swing = 50) {
  const ms = stepMs(tempo, rate);
  return step * ms + (step % 2 === 1 ? ms * 2 * (swing / 100 - 0.5) : 0);
}

/** Which step is sounding at `posMs` in the loop (the last step that has started). */
export function stepAt(posMs, steps, tempo, rate, swing = 50) {
  let current = 0;
  for (let s = 0; s < steps; s++) {
    if (stepStartMs(s, tempo, rate, swing) <= posMs) current = s;
  }
  return current;
}

/** Snap a tick position to the grid; wraps at the end of the loop. */
export function quantizeTicks(ticks, grid = LIVE_GRID, total = Infinity) {
  const snapped = Math.round(ticks / grid) * grid;
  return total === Infinity ? snapped : ((snapped % total) + total) % total;
}

/** Record a played note into the live layer. Times are in ticks from the loop start. */
export function recordLiveNote(pattern, { midi, startTick, endTick, vel = 96 }, { total, quantize = true } = {}) {
  let start = startTick;
  let dur = Math.max(1, endTick - startTick);
  if (quantize) {
    start = quantizeTicks(start, LIVE_GRID);
    dur = Math.max(LIVE_GRID, quantizeTicks(dur, LIVE_GRID));
  }
  if (total) start = ((start % total) + total) % total;
  const note = { midi, start, dur, vel };
  pattern.live.push(note);
  return note;
}

/**
 * The events of one loop for a mode, sorted by time:
 * { ms, type: 'on'|'off'|'drum', midi?, track?, vel, step }.
 * Notes that run past the end of the loop turn off at the start of the next one.
 */
export function buildTimeline(pattern, mode, { steps, tempo, rate, swing = 50, gate = 0.5 }) {
  const events = [];
  const total = loopMs(steps, tempo, rate);
  const ms = stepMs(tempo, rate);
  if (mode === 'drum') {
    for (let t = 0; t < TRACKS; t++) {
      for (let s = 0; s < steps; s++) {
        if (pattern.drum[t][s]) events.push({ ms: stepStartMs(s, tempo, rate, swing), type: 'drum', track: t, vel: 100, step: s });
      }
    }
  } else if (mode === 'keys') {
    for (let s = 0; s < steps; s++) {
      for (const { midi, len } of pattern.keys[s]) {
        const start = stepStartMs(s, tempo, rate, swing);
        const length = Math.min(len, steps - s);
        const end = (start + (length - 1) * ms + gate * ms) % total;
        events.push({ ms: start, type: 'on', midi, vel: 96, step: s });
        events.push({ ms: end, type: 'off', midi, vel: 0, step: s });
      }
    }
  } else if (mode === 'live') {
    const tickMs = 60000 / tempo / TICKS_PER_QUARTER;
    for (const note of pattern.live) {
      const start = note.start * tickMs;
      if (start >= total) continue;
      events.push({ ms: start, type: 'on', midi: note.midi, vel: note.vel, step: 0 });
      events.push({ ms: (start + note.dur * tickMs) % total, type: 'off', midi: note.midi, vel: 0, step: 0 });
    }
  }
  // At the same time an 'off' goes first so a repeated note retriggers.
  return events.sort((a, b) => a.ms - b.ms || (a.type === 'off' ? -1 : 0) - (b.type === 'off' ? -1 : 0));
}

/** Events with ms in (from, to], in playing order; when `to` < `from` the loop wrapped. */
export function eventsBetween(timeline, from, to, total) {
  if (total <= 0) return [];
  if (from <= to) return timeline.filter((e) => e.ms > from && e.ms <= to);
  return [...timeline.filter((e) => e.ms > from), ...timeline.filter((e) => e.ms <= to)];
}
