import { readStored, writeStored } from '../utils/storage.js';
import * as synth from './synth.js';

export const MIN_BPM = 30;
export const MAX_BPM = 200;
const SCHEDULE_AHEAD_SECONDS = 0.12;
const SCHEDULER_INTERVAL_MS = 25;
const TAP_RESET_MS = 2000;
const TAPS_TO_AVERAGE = 6;

/**
 * The metronome's clock, shared by the metronome widget and the playground tile.
 * Clicks are scheduled a little ahead on the audio clock (a timer alone drifts), and `onBeat(index)`
 * runs when each beat is heard, to light a dot. `onChange()` runs after any setting changes.
 * The tempo is saved, so every metronome on the site starts at the last one used.
 * The clock stops when `scope` is disposed.
 */
export function createMetronomeClock(scope, { onBeat = () => {}, onChange = () => {} } = {}) {
  let nextBeatTime = 0;
  let beatIndex = 0;
  let timer = null;
  const taps = [];

  const clock = {
    bpm: readStored('bpm', 80),
    beatsPerBar: 4,
    subdivide: false,
    running: false,

    setBpm(value) {
      clock.bpm = Math.max(MIN_BPM, Math.min(MAX_BPM, Math.round(value)));
      writeStored('bpm', clock.bpm);
      onChange();
    },
    setBeats(count) {
      clock.beatsPerBar = count;
      onChange();
    },
    setSubdivide(on) {
      clock.subdivide = Boolean(on);
      onChange();
    },

    start() {
      if (clock.running) return;
      const audio = synth.getAudioContext();
      if (!audio) return;
      clock.running = true;
      nextBeatTime = audio.currentTime + 0.06;
      beatIndex = 0;
      timer = setInterval(schedule, SCHEDULER_INTERVAL_MS);
      onChange();
    },
    stop() {
      if (!clock.running) return;
      clock.running = false;
      clearInterval(timer);
      onBeat(-1);
      onChange();
    },
    toggle() {
      if (clock.running) clock.stop();
      else clock.start();
    },

    /** Tap tempo: the average gap of the last few taps becomes the tempo. */
    tap() {
      const now = performance.now();
      if (taps.length && now - taps[taps.length - 1] > TAP_RESET_MS) taps.length = 0;
      taps.push(now);
      if (taps.length > TAPS_TO_AVERAGE) taps.shift();
      if (taps.length >= 2) clock.setBpm(60000 / ((taps[taps.length - 1] - taps[0]) / (taps.length - 1)));
    },
  };

  /** Schedule the clicks that fall in the next fraction of a second. */
  function schedule() {
    const audio = synth.getAudioContext();
    if (!audio) return;
    while (nextBeatTime < audio.currentTime + SCHEDULE_AHEAD_SECONDS) {
      const beat = beatIndex;
      const time = nextBeatTime;
      synth.scheduleClick(time, beat === 0);
      if (clock.subdivide) synth.scheduleClick(time + 30 / clock.bpm, false);
      scope.timeout(() => clock.running && onBeat(beat), Math.max(0, (time - audio.currentTime) * 1000));
      nextBeatTime += 60 / clock.bpm;
      beatIndex = (beatIndex + 1) % clock.beatsPerBar;
    }
  }

  scope.add(() => clock.stop());
  return clock;
}
