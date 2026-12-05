/**
 * A small analog-style synth voice: oscillators (saw, square, pulse, triangle, sine), an optional
 * unison stack (the "supersaw"), a resonant lowpass filter with its own envelope, an amplitude
 * envelope, a short pitch blip at the attack and a glide (portamento) between notes.
 *
 * It is the second sound engine of the site, next to the FM voice of fm.js. FM with three
 * operators is poor at classic synth leads and basses, so these patches use subtractive synthesis.
 * They are extras of this app, not sounds of the real SMK-37 Pro.
 *
 * Patch format (`engine: 'analog'`):
 *   osc        [{ wave, octave, detune (cents), level (0..1) }]; wave is one of ANALOG_WAVES
 *   unison     optional { voices, spread (cents) }: every oscillator is repeated `voices` times,
 *              spread evenly from -spread to +spread
 *   filter     { cutoff (Hz), resonance (Q, linear: 0.7 is flat, 10 is a sharp peak),
 *                envAmount (Hz added at the attack), decay (s), sustain (0..1 of envAmount),
 *                attack (s, optional: how long it takes to open, default 4 ms),
 *                keyTrack (0..1, optional: how much the cutoff follows the note, 1 = fully) }
 *   env        amplitude envelope: attack, decay, release in seconds; sustain 0..1
 *   pitchEnv   optional { amount (semitones at the attack, may be negative), decay (s) }: a short pitch blip
 *   formant    optional { vowels: ['u', 'a'], time (s), shift, width }: a voice. Three bandpass filters in
 *              parallel (the formants of a vowel) sit between the oscillators and the lowpass filter.
 *              With two vowels the formants glide from the first to the second in `time` seconds at the
 *              attack (the "uá" of someone talking). `shift` multiplies the frequencies (1.3 = a smaller,
 *              higher voice, like a cartoon). `width` multiplies the bandwidths (default 1): wider
 *              formants let a high note keep its volume, because few harmonics fall inside a narrow one.
 *   vibrato    optional { rate (Hz), depth (cents), delay (s) }: the player's own vibrato. It starts
 *              after `delay` seconds and fades in. It adds to the mod wheel vibrato.
 *   glide      optional seconds to slide from the last note
 *   mono       optional, the patch plays one note at a time
 *   level      optional output trim (default 1), used to match the loudness of the other patches
 *   octave     where the demo phrase is played (-1 low, 0 middle, 1 high)
 *
 * Only `createAnalogVoice` touches Web Audio, through the context it receives, so the pure parts
 * of this file can be imported and tested in node.
 */

import { velocityToPeak } from './fm.js';

/** Seconds the vibrato of a patch takes to fade in once its delay is over. */
const VIBRATO_RAMP_SECONDS = 0.4;

/** Pulse waves are not built in: they are made with a PeriodicWave. Duty = share of the period that is high. */
export const PULSE_DUTY = { pulse25: 0.25, pulse12: 0.125 };
const BUILT_IN_WAVES = ['sawtooth', 'square', 'triangle', 'sine'];
export const ANALOG_WAVES = [...BUILT_IN_WAVES, ...Object.keys(PULSE_DUTY)];

/** Overtones used for a pulse wave. The browser band-limits the wave, so a high count is safe. */
const PULSE_HARMONICS = 96;
/** Starting level of the amplitude envelope: exponential targets cannot start at exactly 0. */
const SILENCE = 0.0001;
/** The loudness every oscillator is matched to (the RMS of a sawtooth), see `waveRms`. */
const REFERENCE_RMS = Math.sqrt(1 / 3);
const MIDDLE_C_HZ = 261.63;
/** Default seconds the filter takes to open at the attack: fast, but not a click. */
const FILTER_OPEN_SECONDS = 0.004;
const MIN_CUTOFF_HZ = 30;
const MAX_CUTOFF_HZ = 20000;

/**
 * Fourier series of a pulse wave with the given duty, as the { real, imag } (cosine and sine)
 * arrays that `createPeriodicWave` wants. Index 0 is the DC offset: it is left at 0 so the wave
 * is centred, which also keeps the loudness of narrow pulses in line with the other waves.
 */
export function pulseCoefficients(duty, harmonics = PULSE_HARMONICS) {
  const real = new Float32Array(harmonics + 1);
  const imag = new Float32Array(harmonics + 1);
  for (let n = 1; n <= harmonics; n++) {
    real[n] = (2 * Math.sin(2 * Math.PI * n * duty)) / (n * Math.PI);
    imag[n] = (2 * (1 - Math.cos(2 * Math.PI * n * duty))) / (n * Math.PI);
  }
  return { real, imag };
}

/** Sample one period of a wave given by Fourier coefficients (phase 0..1). */
function sampleSeries({ real, imag }, phase) {
  let sum = 0;
  for (let n = 1; n < real.length; n++) sum += real[n] * Math.cos(2 * Math.PI * n * phase) + imag[n] * Math.sin(2 * Math.PI * n * phase);
  return sum;
}

/**
 * The RMS of a wave after the browser scales its peak to 1 (the Web Audio default). The RMS is
 * what the ear follows, so it is used to make every wave about as loud as a sawtooth.
 */
export function waveRms(wave) {
  if (wave === 'sawtooth' || wave === 'triangle') return Math.sqrt(1 / 3);
  if (wave === 'sine') return Math.SQRT1_2;
  if (wave === 'square') return 1;
  const duty = PULSE_DUTY[wave];
  if (duty === undefined) throw new Error(`unknown analog wave: ${wave}`);
  const series = pulseCoefficients(duty);
  const steps = 2048;
  let peak = 0;
  let sumSquares = 0;
  for (let i = 0; i < steps; i++) {
    const value = sampleSeries(series, i / steps);
    peak = Math.max(peak, Math.abs(value));
    sumSquares += value * value;
  }
  return Math.sqrt(sumSquares / steps) / peak;
}

/** Detune in cents of each unison voice: evenly spread from -spread to +spread (one voice is not detuned). */
export function unisonDetunes(voices, spread) {
  const count = Math.max(1, Math.round(voices || 1));
  if (count === 1) return [0];
  return Array.from({ length: count }, (_, i) => -spread + (2 * spread * i) / (count - 1));
}

/** The cutoff of a note: `keyTrack` 1 follows the pitch fully (relative to middle C), 0 does not follow it. */
export function trackedCutoff(cutoff, frequency, keyTrack = 0) {
  const tracked = cutoff * (frequency / MIDDLE_C_HZ) ** keyTrack;
  return Math.max(MIN_CUTOFF_HZ, Math.min(MAX_CUTOFF_HZ, tracked));
}

/**
 * Gain of every oscillator of a patch (before the envelope): matches the waves to the same
 * loudness, then divides by the square root of the number of layers, because layers that are not
 * in phase add up as power, not as amplitude. Index i is the i-th entry of `patch.osc`.
 */
export function oscillatorGains(patch) {
  const voices = patch.unison?.voices ?? 1;
  const power = patch.osc.reduce((sum, { level }) => sum + level * level * voices, 0);
  const scale = (patch.level ?? 1) / Math.sqrt(power || 1);
  return patch.osc.map(({ wave, level }) => (level * scale * REFERENCE_RMS) / waveRms(wave));
}

/**
 * Formants (F1, F2, F3 in Hz) of the vowels of a high voice (a soprano), the voice type that is
 * closest to a cartoon or a choir. The ear hears the vowel from where these three peaks are.
 */
export const FORMANTS = {
  a: [800, 1150, 2900],
  e: [350, 2000, 2800],
  i: [270, 2140, 2950],
  o: [450, 800, 2830],
  u: [325, 700, 2700],
};
/** Level of F1, F2 and F3 relative to each other: the higher the formant, the weaker it is. */
export const FORMANT_GAINS = [1, 0.5, 0.25];
/** Bandwidth in Hz of F1, F2 and F3: the width of each peak, so Q = frequency / bandwidth. */
export const FORMANT_BANDWIDTHS = [80, 90, 120];
/** Most the compensation may raise the sound: past this a note would only be noise and hiss. */
const MAX_FORMANT_MAKEUP = 12;

/** The shifted formant frequencies of a vowel. */
export function formantFrequencies(vowel, shift = 1) {
  const table = FORMANTS[vowel];
  if (!table) throw new Error(`unknown vowel: ${vowel}`);
  return table.map((hz) => hz * shift);
}

/** Q of the bandpass filter of formant `index` (0..2) at `frequency`. `width` scales the bandwidth. */
export const formantQ = (frequency, index, width = 1) => frequency / (FORMANT_BANDWIDTHS[index] * width);

/** The vowels of a formant setting as an array: one name is accepted as a shorthand. */
export function formantVowels(formant) {
  const vowels = Array.isArray(formant.vowels) ? formant.vowels : [formant.vowels];
  return vowels.length ? vowels : ['a'];
}

/**
 * Gain of the three parallel bandpass filters at `hz`, as the length of the sum of their complex
 * responses (they are added, so the phases count). A bandpass with a peak gain of 1 is
 * H = (jx/Q) / (1 - x^2 + jx/Q) with x = hz / centre.
 */
export function formantResponse(hz, frequencies, qs, gains = FORMANT_GAINS) {
  let real = 0;
  let imag = 0;
  frequencies.forEach((centre, i) => {
    const x = hz / centre;
    const a = x / qs[i];
    const d = (1 - x * x) ** 2 + a * a;
    real += (gains[i] * a * a) / d;
    imag += (gains[i] * a * (1 - x * x)) / d;
  });
  return Math.hypot(real, imag);
}

/** Relative size of the harmonics of a wave: harmonic n (1 = the fundamental) has amplitude out[n - 1]. */
export function harmonicAmplitudes(wave, count) {
  if (wave in PULSE_DUTY) {
    const { real, imag } = pulseCoefficients(PULSE_DUTY[wave], count);
    return Array.from({ length: count }, (_, i) => Math.hypot(real[i + 1], imag[i + 1]));
  }
  return Array.from({ length: count }, (_, i) => {
    const n = i + 1;
    if (wave === 'sine') return n === 1 ? 1 : 0;
    if (wave === 'sawtooth') return 1 / n;
    if (n % 2 === 0) return 0; // square and triangle have only odd harmonics
    return wave === 'square' ? 1 / n : 1 / (n * n);
  });
}

/**
 * How much louder to make the sound after the formant filters so it keeps the loudness of the same
 * patch without them. The filters keep only a few narrow bands, so most of the energy is lost; how
 * much depends on where the harmonics of the note fall. This adds up the power of the harmonics of
 * every oscillator before and after the filters, and returns the amplitude ratio (1 or more).
 */
export function formantMakeup(patch, frequency, vowel) {
  const { shift = 1, width = 1 } = patch.formant;
  const centres = formantFrequencies(vowel, shift);
  const qs = centres.map((hz, i) => formantQ(hz, i, width));
  const gains = oscillatorGains(patch);
  let before = 0;
  let after = 0;
  patch.osc.forEach(({ wave, octave = 0 }, index) => {
    const base = frequency * 2 ** octave;
    const count = Math.min(200, Math.floor(10000 / base));
    harmonicAmplitudes(wave, count).forEach((amplitude, i) => {
      const power = (gains[index] * amplitude) ** 2;
      before += power;
      after += power * formantResponse(base * (i + 1), centres, qs) ** 2;
    });
  });
  if (!(after > 0)) return MAX_FORMANT_MAKEUP;
  return Math.max(1, Math.min(MAX_FORMANT_MAKEUP, Math.sqrt(before / after)));
}

/** Depth in cents of the own vibrato of a patch `seconds` after the note starts: nothing until the delay, then a fade-in. */
export function vibratoDepth({ depth, delay = 0 }, seconds) {
  return depth * Math.max(0, Math.min(1, (seconds - delay) / VIBRATO_RAMP_SECONDS));
}

/** One PeriodicWave per context and pulse wave, because making one is not free. */
const pulseWaves = new WeakMap();
function pulseWave(ctx, wave) {
  let cache = pulseWaves.get(ctx);
  if (!cache) pulseWaves.set(ctx, (cache = new Map()));
  if (!cache.has(wave)) {
    const { real, imag } = pulseCoefficients(PULSE_DUTY[wave]);
    cache.set(wave, ctx.createPeriodicWave(real, imag));
  }
  return cache.get(wave);
}

/**
 * The formant filters of a voice: three bandpass filters in parallel, then a gain that makes up for
 * the energy they remove. Returns the node the oscillators connect to. With two vowels every
 * frequency, Q and the makeup gain move from the first vowel to the second in `time` seconds.
 */
function createFormantBank(ctx, { patch, frequency, now, output, nodes }) {
  const { shift = 1, width = 1, time = 0.08 } = patch.formant;
  const [from, to = from] = formantVowels(patch.formant);
  const start = formantFrequencies(from, shift);
  const end = formantFrequencies(to, shift);
  const moves = from !== to;
  const arrive = now + Math.max(0.01, time);

  const input = ctx.createGain();
  const makeup = ctx.createGain();
  makeup.connect(output);
  makeup.gain.setValueAtTime(formantMakeup(patch, frequency, from), now);
  if (moves) makeup.gain.linearRampToValueAtTime(formantMakeup(patch, frequency, to), arrive);
  nodes.push(input, makeup);

  start.forEach((hz, i) => {
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.setValueAtTime(hz, now);
    band.Q.setValueAtTime(formantQ(hz, i, width), now);
    if (moves) {
      // Exponential ramps move the same number of octaves per second, which is how a voice sounds.
      band.frequency.exponentialRampToValueAtTime(end[i], arrive);
      band.Q.exponentialRampToValueAtTime(formantQ(end[i], i, width), arrive);
    }
    const level = ctx.createGain();
    level.gain.value = FORMANT_GAINS[i];
    input.connect(band);
    band.connect(level);
    level.connect(makeup);
    nodes.push(band, level);
  });
  return input;
}

/**
 * Build one sounding analog note and start it now.
 *   options: { destination, vibrato (GainNode with the LFO, or null), frequency, velocity, patch,
 *              bendCents, fromFrequency (the glide starts here when the patch has a glide) }
 * Returns { gain, partials: [{ oscillator, detune }], sources, release, nodes } like `createFmVoice`:
 * `gain` is the output (fade it to stop the note), `partials` carry the base detune so a pitch bend
 * can be added on top, `sources` are extra sources of the note that must be stopped with it (the
 * vibrato LFO), and `nodes` are disconnected when the note is cleaned up.
 */
export function createAnalogVoice(ctx, { destination, vibrato, frequency, velocity, patch, bendCents = 0, fromFrequency = null }) {
  const now = ctx.currentTime;
  const { filter: filterSettings, env } = patch;
  const nodes = [];

  const output = ctx.createGain();
  output.connect(destination);

  // Filter: the cutoff opens by `envAmount` at the attack and falls back, the "blip" of a synth lead.
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  // Web Audio takes the lowpass Q in decibels; the patch uses the linear Q of a synth manual.
  filter.Q.value = 20 * Math.log10(Math.max(0.5, filterSettings.resonance ?? 0.7));
  const base = trackedCutoff(filterSettings.cutoff, frequency, filterSettings.keyTrack);
  const top = Math.min(MAX_CUTOFF_HZ, base + (filterSettings.envAmount ?? 0) * (base / filterSettings.cutoff));
  const settle = base + (top - base) * (filterSettings.sustain ?? 0);
  const cutoff = filter.frequency;
  cutoff.setValueAtTime(base, now);
  if (top !== base) {
    const opened = now + Math.max(0.002, filterSettings.attack ?? FILTER_OPEN_SECONDS);
    cutoff.linearRampToValueAtTime(top, opened);
    cutoff.setTargetAtTime(settle, opened, Math.max(0.005, (filterSettings.decay ?? 0.1) / 3));
  }
  filter.connect(output);
  nodes.push(filter);

  // Formants: the oscillators feed three bandpass filters in parallel instead of the lowpass directly.
  const input = patch.formant ? createFormantBank(ctx, { patch, frequency, now, output: filter, nodes }) : filter;

  // Pitch blip: a shared offset in cents added to the detune of every oscillator. It lives on the
  // detune input, so the glide (on the frequency) and the pitch bend (on the detune value) still work.
  let blip = null;
  if (patch.pitchEnv?.amount) {
    blip = ctx.createConstantSource();
    const decay = Math.max(0.005, patch.pitchEnv.decay / 3);
    blip.offset.setValueAtTime(patch.pitchEnv.amount * 100, now);
    blip.offset.setTargetAtTime(0, now, decay);
    blip.start(now);
    blip.stop(now + decay * 10); // by then the offset is under 0.01% of its start
    nodes.push(blip);
  }

  // Own vibrato: one LFO for the whole voice that fades in after a delay. It lives on the detune
  // input like the blip, so it adds to the mod wheel vibrato, the glide and the pitch bend.
  const sources = [];
  let lfoOut = null;
  if (patch.vibrato?.depth) {
    const lfo = ctx.createOscillator();
    lfo.frequency.value = patch.vibrato.rate ?? 5.5;
    lfoOut = ctx.createGain();
    const delay = patch.vibrato.delay ?? 0;
    lfoOut.gain.setValueAtTime(0, now);
    lfoOut.gain.setValueAtTime(0, now + delay);
    lfoOut.gain.linearRampToValueAtTime(patch.vibrato.depth, now + delay + VIBRATO_RAMP_SECONDS);
    lfo.connect(lfoOut);
    lfo.start(now);
    sources.push(lfo);
    nodes.push(lfo, lfoOut);
  }

  // Oscillators: every patch oscillator, repeated for the unison voices.
  const gains = oscillatorGains(patch);
  const detunes = unisonDetunes(patch.unison?.voices, patch.unison?.spread ?? 0);
  const glides = fromFrequency && patch.glide > 0;
  const partials = [];
  patch.osc.forEach(({ wave, octave = 0, detune = 0 }, index) => {
    const target = frequency * 2 ** octave;
    for (const spread of detunes) {
      const oscillator = ctx.createOscillator();
      if (wave in PULSE_DUTY) oscillator.setPeriodicWave(pulseWave(ctx, wave));
      else oscillator.type = wave;
      if (glides) {
        // An exponential ramp moves the same number of semitones per second, which sounds even.
        oscillator.frequency.setValueAtTime(fromFrequency * 2 ** octave, now);
        oscillator.frequency.exponentialRampToValueAtTime(target, now + patch.glide);
      } else {
        oscillator.frequency.value = target;
      }
      oscillator.detune.value = detune + spread + bendCents;
      if (vibrato) vibrato.connect(oscillator.detune);
      if (blip) blip.connect(oscillator.detune);
      if (lfoOut) lfoOut.connect(oscillator.detune);
      const level = ctx.createGain();
      level.gain.value = gains[index];
      oscillator.connect(level);
      level.connect(input);
      nodes.push(level);
      partials.push({ oscillator, detune: detune + spread });
    }
  });

  // Amplitude envelope (ADSR; the release is applied when the note stops).
  const peak = velocityToPeak(velocity);
  const attackEnd = now + Math.max(0.003, env.attack);
  const g = output.gain;
  g.setValueAtTime(SILENCE, now);
  g.linearRampToValueAtTime(peak, attackEnd);
  g.setTargetAtTime(Math.max(SILENCE, peak * env.sustain), attackEnd, Math.max(0.01, env.decay / 3));

  for (const { oscillator } of partials) oscillator.start(now);
  return { gain: output, partials, sources, release: env.release, nodes };
}
