/**
 * Drum sounds made in the browser, one for each General MIDI drum note the pads send (36 to 51),
 * so each pad has its own sound and a DAW plays the same kind of drum for the same pad.
 * No sound files: every drum is built from oscillators and filtered noise.
 *
 *   35/36 kick     37 side stick   38 snare        39 hand clap    40 electric snare
 *   41 low floor tom   42 closed hi-hat   43 high floor tom   44 pedal hi-hat   45 low tom
 *   46 open hi-hat     47 low-mid tom     48 high-mid tom     49 crash          50 high tom
 *   51 ride
 * Any other note gets the snare.
 */

let noiseBuffer = null;

/** Two seconds of white noise, made once and shared by every hit. */
function getNoise(ctx) {
  if (noiseBuffer?.sampleRate === ctx.sampleRate) return noiseBuffer;
  noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const samples = noiseBuffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  return noiseBuffer;
}

/** A gain that jumps to `level` and fades out in `seconds`. */
function envelope(ctx, destination, start, level, seconds) {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(level, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
  gain.connect(destination);
  return gain;
}

/** A burst of noise through a filter. */
function noise(ctx, out, start, { level, seconds, type = 'bandpass', frequency, q = 1 }) {
  const source = ctx.createBufferSource();
  source.buffer = getNoise(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = frequency;
  filter.Q.value = q;
  source.connect(filter);
  filter.connect(envelope(ctx, out, start, level, seconds));
  source.start(start);
  source.stop(start + seconds + 0.05);
}

/** A tone that slides from `from` to `to` Hz while it fades: kicks and toms. */
function drop(ctx, out, start, { level, seconds, from, to, wave = 'sine', slide = seconds * 0.5 }) {
  const oscillator = ctx.createOscillator();
  oscillator.type = wave;
  oscillator.frequency.setValueAtTime(from, start);
  oscillator.frequency.exponentialRampToValueAtTime(to, start + slide);
  oscillator.connect(envelope(ctx, out, start, level, seconds));
  oscillator.start(start);
  oscillator.stop(start + seconds + 0.05);
}

// Six square waves at odd ratios, like the 808: they make the metal ring of hi-hats and cymbals.
const METAL_RATIOS = [2, 3, 4.16, 5.43, 6.79, 8.21];
function metal(ctx, out, start, { level, seconds, base = 40, highpass = 7000 }) {
  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = highpass;
  filter.connect(envelope(ctx, out, start, level, seconds));
  for (const ratio of METAL_RATIOS) {
    const oscillator = ctx.createOscillator();
    oscillator.type = 'square';
    oscillator.frequency.value = base * ratio;
    oscillator.connect(filter);
    oscillator.start(start);
    oscillator.stop(start + seconds + 0.05);
  }
}

const tom = (pitch) => (ctx, out, t, v) => {
  drop(ctx, out, t, { level: v * 0.7, seconds: 0.45, from: pitch * 1.6, to: pitch, slide: 0.12 });
  noise(ctx, out, t, { level: v * 0.15, seconds: 0.05, frequency: pitch * 8 });
};

const snare = (ctx, out, t, v) => {
  drop(ctx, out, t, { level: v * 0.6, seconds: 0.12, from: 240, to: 180, wave: 'triangle' });
  noise(ctx, out, t, { level: v * 0.7, seconds: 0.2, type: 'highpass', frequency: 1500 });
};

/** note -> (ctx, output, start time, level 0..1) */
const DRUMS = {
  36(ctx, out, t, v) {
    drop(ctx, out, t, { level: v * 1.1, seconds: 0.4, from: 150, to: 45, slide: 0.12 });
    noise(ctx, out, t, { level: v * 0.2, seconds: 0.012, frequency: 3000 }); // the beater click
  },
  37(ctx, out, t, v) {
    drop(ctx, out, t, { level: v * 0.8, seconds: 0.03, from: 900, to: 700, wave: 'square' });
    noise(ctx, out, t, { level: v * 1.5, seconds: 0.04, frequency: 2500, q: 2 });
  },
  38: snare,
  39(ctx, out, t, v) {
    // A clap is a few hands a few milliseconds apart, then a short room tail.
    for (const delay of [0, 0.011, 0.022]) noise(ctx, out, t + delay, { level: v * 3, seconds: 0.012, frequency: 1200, q: 1 });
    noise(ctx, out, t + 0.03, { level: v * 2.2, seconds: 0.18, frequency: 1200, q: 1 });
  },
  40(ctx, out, t, v) {
    drop(ctx, out, t, { level: v * 0.5, seconds: 0.08, from: 300, to: 220, wave: 'triangle' });
    noise(ctx, out, t, { level: v * 0.8, seconds: 0.13, type: 'highpass', frequency: 2500 });
  },
  41: tom(75),
  42(ctx, out, t, v) {
    metal(ctx, out, t, { level: v * 0.35, seconds: 0.05 });
    noise(ctx, out, t, { level: v * 0.25, seconds: 0.04, type: 'highpass', frequency: 8000 });
  },
  43: tom(95),
  44(ctx, out, t, v) {
    metal(ctx, out, t, { level: v * 0.4, seconds: 0.04, highpass: 6000 });
  },
  45: tom(115),
  46(ctx, out, t, v) {
    metal(ctx, out, t, { level: v * 0.3, seconds: 0.4 });
    noise(ctx, out, t, { level: v * 0.2, seconds: 0.35, type: 'highpass', frequency: 8000 });
  },
  47: tom(140),
  48: tom(165),
  49(ctx, out, t, v) {
    metal(ctx, out, t, { level: v * 0.25, seconds: 1.4, base: 45, highpass: 5000 });
    noise(ctx, out, t, { level: v * 0.35, seconds: 1.2, type: 'highpass', frequency: 4500 });
  },
  50: tom(195),
  51(ctx, out, t, v) {
    metal(ctx, out, t, { level: v * 0.3, seconds: 0.9, base: 60, highpass: 8000 });
    noise(ctx, out, t, { level: v * 0.3, seconds: 0.6, frequency: 9000, q: 1 });
  },
};
DRUMS[35] = DRUMS[36];

/** Play one drum `note` into `destination`, `level` from 0 to 1. */
export function playDrumNote(ctx, destination, note, level) {
  (DRUMS[note] ?? snare)(ctx, destination, ctx.currentTime, level);
}
