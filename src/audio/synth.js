import { BANK_IDS, BANKS, getPatch } from '../content/index.js';
import { events } from '../utils/events.js';
import { playDrumNote } from './drums.js';
import { createAnalogVoice } from './analog.js';
import { createFmVoice } from './fm.js';

/**
 * A small Web Audio synthesizer: a piano-like voice, a few drum sounds and the
 * metronome click. Everything is created lazily on first use because browsers
 * only allow audio after a user gesture.
 *
 * It also copies the SMK-37 Pro internal sound: when it is on (PATCH button or
 * `setPatchEnabled(true)`), notes use the FM patch picked in banks A to D (see fm.js),
 * shaped by the PARA page. Banks E to H are extras of this site, mostly analog-style patches
 * (see analog.js); they go through the same bus, PARA volume and FX. The FX page (cutoff, distortion, delay, reverb) sits after
 * everything the app plays.
 *
 * Signal path:
 *   piano ──────────────┐
 *   FM voices → fmBus ──┴→ keysBus ─┐
 *   drums ────────────────→ padsBus ─┼→ masterGain → expressionGain → [lowpass] → distortion
 *   metronome click ──────→ clickBus ┘
 *     → delay → reverb → compressor → speakers
 * The buses are the mixer the faders move (see `setMix` and `input/faders.js`).
 * Each effect has a dry and a wet path; at the default values the wet paths are silent
 * and the lowpass is bypassed, so the sound is the same as without the chain.
 */

const MASTER_SCALE = 1.2;
const BLOCKED_CHECK_MS = 300; // how long `resume()` gets before the audio counts as blocked
const VIBRATO_RATE_HZ = 5.5;
const MAX_VIBRATO_CENTS = 45;

// One piano note = four sine/triangle partials with these relative settings.
const PARTIALS = [
  { type: 'triangle', multiple: 1, gain: 0.6, detune: 0 },
  { type: 'sine', multiple: 2, gain: 0.18, detune: 0 },
  { type: 'sine', multiple: 1, gain: 0.35, detune: 6 },
  { type: 'sine', multiple: 3, gain: 0.05, detune: 0 },
];
// Low notes add these overtones, faded in below middle C. A real piano's bass is mostly overtones;
// without them the low octaves are a deep hum that laptop and phone speakers barely play.
const LOW_PARTIALS = [
  { type: 'sine', multiple: 2, gain: 0.2, detune: 0 },
  { type: 'sine', multiple: 3, gain: 0.34, detune: 0 },
  { type: 'sine', multiple: 4, gain: 0.28, detune: 0 },
  { type: 'sine', multiple: 5, gain: 0.22, detune: 0 },
  { type: 'sine', multiple: 6, gain: 0.16, detune: 0 },
  { type: 'sine', multiple: 8, gain: 0.1, detune: 0 },
];
const MIDDLE_C = 60;
const lowness = (midi) => Math.sqrt(Math.max(0, Math.min(1, (MIDDLE_C - midi) / 36))); // 0 from C4 up, 1 at C1

let context = null;
let compressor = null; // last node before the speakers: the recorder listens here
let recordingDestination = null;
let masterGain = null;
let vibratoGain = null; // depth of the shared vibrato LFO
let volume = 0.7;
let sustainOn = false;
let bendCents = 0;
let warnedUnavailable = false;
let expression = 1;
let fmBus = null; // volume of the internal sound (PARA volume)
let expressionGain = null;
let fx = null; // the effect nodes, see buildFxChain
let buses = null; // { keys, pads, click }: one gain per part of the mixer
let lastFrequency = null; // the last note of the internal sound, where a glide starts

/** The mixer, all 0..1 like a fader. MIX_UNITY is the fader spot that leaves the level as it was. */
const MIX_UNITY = 0.8;
const mix = { keys: MIX_UNITY, pads: MIX_UNITY, click: MIX_UNITY, master: MIX_UNITY };
const faderGain = (value) => (value / MIX_UNITY) ** 2; // squared, so the fader feels even to the ear
const masterLevel = () => volume * MASTER_SCALE * faderGain(mix.master);

const MIN_CUTOFF_HZ = 150;
const MAX_CUTOFF_HZ = 18000;
const DELAY_SECONDS = 0.32;
const DELAY_FEEDBACK = 0.38;
const REVERB_SECONDS = 2.4;

/** The internal sound state: on/off, the chosen patch and the PARA and FX pages. */
const sound = {
  enabled: false,
  bank: 0,
  patch: 0,
  para: { algorithm: BANKS[0].patches[0].algorithm, feedback: BANKS[0].patches[0].feedback, mono: false, volume: 0.8 },
  fx: { cutoff: 1, distortion: 0, reverb: 0, delay: 0 },
};

/** Active voices by MIDI note: { gain, partials: [{ oscillator, detune }], sustained } */
const voices = new Map();

const midiToFrequency = (midi) => 440 * 2 ** ((midi - 69) / 12);

/** The shared AudioContext, created (and resumed) on demand. Null when the browser has no Web Audio. */
export function getAudioContext() {
  if (!context) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      if (!warnedUnavailable) events.emit('audio:unavailable');
      warnedUnavailable = true;
      return null;
    }
    context = new AudioContextClass();
    masterGain = context.createGain();
    masterGain.gain.value = masterLevel();
    buses = {};
    for (const part of ['keys', 'pads', 'click']) {
      buses[part] = context.createGain();
      buses[part].gain.value = faderGain(mix[part]);
      buses[part].connect(masterGain);
    }
    compressor = context.createDynamicsCompressor();
    buildFxChain(context, masterGain, compressor);
    compressor.connect(context.destination);
    fmBus = context.createGain();
    fmBus.gain.value = sound.para.volume;
    fmBus.connect(buses.keys);

    const lfo = context.createOscillator();
    lfo.frequency.value = VIBRATO_RATE_HZ;
    vibratoGain = context.createGain();
    vibratoGain.gain.value = 0;
    lfo.connect(vibratoGain);
    lfo.start();
    // The browser blocks audio until a click or a key press. A note from the MIDI keyboard does
    // not count, so tell the page (notices.js shows a message) and say when it plays again.
    context.addEventListener('statechange', () => { if (context.state === 'running') events.emit('audio:running'); });
  }
  if (context.state === 'suspended') {
    context.resume();
    setTimeout(() => { if (context.state === 'suspended') events.emit('audio:blocked'); }, BLOCKED_CHECK_MS);
  }
  return context;
}

/** Equal-power dry/wet levels for a mix from 0 (all dry) to 1 (all wet). */
const dryWet = (mix) => [Math.cos((mix * Math.PI) / 2), Math.sin((mix * Math.PI) / 2)];

/** A soft clipping curve for the distortion. */
function distortionCurve(amount = 40) {
  const curve = new Float32Array(1024);
  for (let i = 0; i < curve.length; i++) {
    const x = (i / (curve.length - 1)) * 2 - 1;
    curve[i] = ((1 + amount) * x) / (1 + amount * Math.abs(x));
  }
  return curve;
}

/** A stereo impulse made of noise that fades out: a simple room for the convolver. */
function reverbImpulse(ctx) {
  const length = Math.round(ctx.sampleRate * REVERB_SECONDS);
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const samples = impulse.getChannelData(channel);
    for (let i = 0; i < length; i++) samples[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3;
  }
  return impulse;
}

/** A stage with a dry path and a wet path (through `effectIn` ... `effectOut`) that meet in `output`. */
function dryWetStage(ctx, input, output, effectIn, effectOut) {
  const dry = ctx.createGain();
  const wet = ctx.createGain();
  wet.gain.value = 0;
  input.connect(dry);
  dry.connect(output);
  input.connect(effectIn);
  effectOut.connect(wet);
  wet.connect(output);
  return { dry, wet };
}

function buildFxChain(ctx, input, output) {
  expressionGain = ctx.createGain();
  expressionGain.gain.value = expression;
  input.connect(expressionGain);

  const lowpass = ctx.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.Q.value = 0.9;
  const distortionIn = ctx.createGain();
  lowpass.connect(distortionIn);

  const shaper = ctx.createWaveShaper();
  shaper.curve = distortionCurve();
  shaper.oversample = '2x';
  const shaperLevel = ctx.createGain();
  shaperLevel.gain.value = 0.5; // the clipped sound is much louder
  shaper.connect(shaperLevel);
  const delayIn = ctx.createGain();
  const distortion = dryWetStage(ctx, distortionIn, delayIn, shaper, shaperLevel);

  const delayNode = ctx.createDelay(2);
  delayNode.delayTime.value = DELAY_SECONDS;
  const delayFeedback = ctx.createGain();
  delayFeedback.gain.value = DELAY_FEEDBACK;
  delayNode.connect(delayFeedback);
  delayFeedback.connect(delayNode);
  const reverbIn = ctx.createGain();
  const delay = dryWetStage(ctx, delayIn, reverbIn, delayNode, delayNode);

  const convolver = ctx.createConvolver();
  convolver.buffer = reverbImpulse(ctx);
  const reverb = dryWetStage(ctx, reverbIn, output, convolver, convolver);

  fx = { lowpass, distortionIn, lowpassActive: null, distortion, delay, reverb };
  applyFx();
}

/** Send the FX values to the nodes. The lowpass is left out of the path when fully open. */
function applyFx() {
  if (!fx) return;
  const now = context.currentTime;
  const { cutoff, distortion, delay, reverb } = sound.fx;
  const filterOn = cutoff < 1;
  if (fx.lowpassActive !== filterOn) {
    expressionGain.disconnect();
    expressionGain.connect(filterOn ? fx.lowpass : fx.distortionIn);
    fx.lowpassActive = filterOn;
  }
  fx.lowpass.frequency.setTargetAtTime(MIN_CUTOFF_HZ * (MAX_CUTOFF_HZ / MIN_CUTOFF_HZ) ** cutoff, now, 0.02);
  for (const [stage, mix] of [[fx.distortion, distortion], [fx.delay, delay], [fx.reverb, reverb]]) {
    const [dry, wet] = dryWet(mix);
    stage.dry.gain.setTargetAtTime(dry, now, 0.02);
    stage.wet.gain.setTargetAtTime(wet, now, 0.02);
  }
}

/**
 * A MediaStream with everything the app plays (keys, pads, built-in sounds, metronome),
 * exactly as it goes to the speakers. Null when the browser cannot record audio.
 */
export function getRecordingStream() {
  const ctx = getAudioContext();
  if (!ctx || !ctx.createMediaStreamDestination) return null;
  if (!recordingDestination) {
    recordingDestination = ctx.createMediaStreamDestination();
    compressor.connect(recordingDestination);
  }
  return recordingDestination.stream;
}

export function setMasterVolume(value) {
  volume = value;
  if (masterGain) masterGain.gain.value = masterLevel();
}

/** Move the mixer: { keys, pads, click, master }, each 0..1 (MIX_UNITY = normal level). */
export function setMix(values) {
  for (const part of Object.keys(mix)) if (values[part] !== undefined) mix[part] = clamp01(values[part]);
  if (context) {
    const now = context.currentTime;
    for (const part of Object.keys(buses)) buses[part].gain.setTargetAtTime(faderGain(mix[part]), now, 0.02);
    masterGain.gain.setTargetAtTime(masterLevel(), now, 0.02);
  }
  events.emit('sound:change');
}

export const getMix = () => ({ ...mix });

export const getMasterVolume = () => volume;

/** Extra gain for an expression pedal, 0..1 (1 = full, the default). Applies to everything. */
export function setExpression(value) {
  expression = Math.max(0, Math.min(1, value));
  if (expressionGain) expressionGain.gain.setTargetAtTime(expression, context.currentTime, 0.02);
}

export const getExpression = () => expression;

// ---------------------------------------------------------------- internal sound (PATCH, PARA, FX)

const clamp01 = (value) => Math.max(0, Math.min(1, Number(value) || 0));
const bankIndex = (bank) => (typeof bank === 'string' ? BANK_IDS.indexOf(bank.toUpperCase()) : bank);

/** A copy of the internal sound state, with the current patch object. */
export function getSoundState() {
  return {
    enabled: sound.enabled,
    bank: sound.bank,
    bankId: BANK_IDS[sound.bank],
    patch: sound.patch,
    patchData: getPatch(sound.bank, sound.patch),
    para: { ...sound.para },
    fx: { ...sound.fx },
  };
}

/** Turn the internal sound on (notes use the FM patch) or off (notes use the piano voice). */
export function setPatchEnabled(on) {
  if (sound.enabled === Boolean(on)) return;
  stopAllVoices();
  sound.enabled = Boolean(on);
  events.emit('sound:change');
}

/**
 * Pick a preset: `bank` is 'A'..'H' or 0..7, `index` is 0..7. An FM patch loads its algorithm and
 * feedback into PARA. An analog patch has neither; it sets mono on or off, because a lead with a
 * glide only makes sense one note at a time.
 */
export function selectPatch(bank, index) {
  const b = bankIndex(bank);
  const patch = getPatch(b, index);
  if (!patch) return;
  sound.bank = b;
  sound.patch = index;
  if (patch.engine === 'analog') {
    sound.para.mono = Boolean(patch.mono);
  } else {
    sound.para.algorithm = patch.algorithm;
    sound.para.feedback = patch.feedback;
    sound.para.mono = false;
  }
  events.emit('sound:change');
}

/** Change the PARA page: { algorithm (1..32), feedback (0..1), mono (boolean), volume (0..1) }. */
export function setPara(values) {
  const para = sound.para;
  if (values.algorithm !== undefined) para.algorithm = Math.max(1, Math.min(32, Math.round(Number(values.algorithm) || 1)));
  if (values.feedback !== undefined) para.feedback = clamp01(values.feedback);
  if (values.mono !== undefined) para.mono = Boolean(values.mono);
  if (values.volume !== undefined) para.volume = clamp01(values.volume);
  if (fmBus) fmBus.gain.setTargetAtTime(para.volume, context.currentTime, 0.02);
  events.emit('sound:change');
}

/** Change the FX page, all 0..1: { cutoff (1 = open), distortion, reverb, delay } (0 = dry). */
export function setFx(values) {
  for (const key of Object.keys(sound.fx)) if (values[key] !== undefined) sound.fx[key] = clamp01(values[key]);
  applyFx();
  events.emit('sound:change');
}

// The PATCH button on the drawing turns the internal sound on and off.
events.on('device:button', ({ id } = {}) => {
  if (id === 'PATCH') setPatchEnabled(!sound.enabled);
});

function stopVoice(midi, { fast = false } = {}) {
  const voice = voices.get(midi);
  if (!voice || !context) return;
  voices.delete(midi);

  const now = context.currentTime;
  const releaseSeconds = fast ? 0.04 : (voice.release ?? 0.4);
  const gain = voice.gain.gain;
  if (gain.cancelAndHoldAtTime) {
    gain.cancelAndHoldAtTime(now);
  } else {
    const current = gain.value;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(current, now);
  }
  gain.setTargetAtTime(0, now, releaseSeconds / 4);
  // `sources` are extra sources of a voice (the vibrato LFO of an analog patch) that must end with the note.
  const sources = [...voice.partials.map(({ oscillator }) => oscillator), ...(voice.sources || [])];
  for (const source of sources) {
    try {
      source.stop(now + releaseSeconds * 2 + 0.1);
    } catch {
      /* already stopped */
    }
  }
  setTimeout(() => {
    for (const { oscillator } of voice.partials) {
      try {
        vibratoGain.disconnect(oscillator.detune);
      } catch {
        /* already disconnected */
      }
    }
    voice.gain.disconnect();
    for (const node of voice.nodes || []) node.disconnect();
  }, (releaseSeconds * 2 + 0.3) * 1000);
}

/** Stop every sounding note quickly (used when the voice type changes). */
function stopAllVoices() {
  for (const midi of [...voices.keys()]) stopVoice(midi, { fast: true });
}

/** Start a note with the current patch of the internal sound (FM or analog). */
function fmNoteOn(ctx, midi, velocity) {
  const patch = getPatch(sound.bank, sound.patch);
  const frequency = midiToFrequency(midi);
  const held = voices.size > 0;
  if (sound.para.mono) for (const other of [...voices.keys()]) stopVoice(other, { fast: true });
  const common = { destination: fmBus, vibrato: vibratoGain, frequency, velocity, patch, bendCents };
  const voice = patch.engine === 'analog'
    // A mono lead always slides from the last note, like the portamento of a classic synth.
    // In poly a slide only makes sense while another note is still held.
    ? createAnalogVoice(ctx, { ...common, fromFrequency: patch.glide && (sound.para.mono || held) ? lastFrequency : null })
    : createFmVoice(ctx, { ...common, algorithm: sound.para.algorithm, feedback: sound.para.feedback });
  lastFrequency = frequency;
  voices.set(midi, { ...voice, sustained: false });
}

/** Start a note. `velocity` is 1..127. Also tells the UI the key should look pressed. */
export function noteOn(midi, velocity = 96) {
  events.emit('note:lit', { midi, on: true });
  const ctx = getAudioContext();
  if (!ctx) return;
  stopVoice(midi, { fast: true });
  if (sound.enabled) {
    fmNoteOn(ctx, midi, velocity);
    return;
  }

  const now = ctx.currentTime;
  const frequency = midiToFrequency(midi);
  const loudness = (velocity / 127) ** 1.4;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  const low = lowness(midi);
  // The filter follows the note, but never closes below a floor that rises for low notes, so
  // their overtones get through.
  filter.frequency.value = Math.min(14000, Math.max(frequency * (3 + loudness * 12), 600 + low * 2400));
  filter.Q.value = 0.2;
  const gain = ctx.createGain();
  filter.connect(gain);
  gain.connect(buses.keys);

  const layers = [...PARTIALS, ...(low ? LOW_PARTIALS.map((partial) => ({ ...partial, gain: partial.gain * low })) : [])];
  const partials = layers.map(({ type, multiple, gain: partialGain, detune }) => {
    const oscillator = ctx.createOscillator();
    oscillator.type = type;
    oscillator.frequency.value = frequency * multiple;
    oscillator.detune.value = detune + bendCents;
    const level = ctx.createGain();
    level.gain.value = partialGain;
    oscillator.connect(level);
    level.connect(filter);
    vibratoGain.connect(oscillator.detune);
    oscillator.start(now);
    return { oscillator, detune };
  });

  // Piano-like envelope: instant attack, then a slow decay towards a quiet sustain.
  const peak = 0.08 + loudness * 0.55;
  const decaySeconds = Math.max(0.35, Math.min(1.6, 1.6 - (midi - 36) / 50));
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(peak, now + 0.006);
  gain.gain.setTargetAtTime(peak * 0.25, now + 0.006, decaySeconds);
  voices.set(midi, { gain, partials, sustained: false });
}

export function noteOff(midi) {
  events.emit('note:lit', { midi, on: false });
  const voice = voices.get(midi);
  if (!voice) return;
  if (sustainOn) voice.sustained = true; // keeps sounding until the pedal is released
  else stopVoice(midi);
}

export function setSustain(on) {
  sustainOn = on;
  events.emit('sustain', on);
  if (on) return;
  for (const [midi, voice] of [...voices]) if (voice.sustained) stopVoice(midi);
}

/** Bend all notes by `semitones` (-2..2). */
export function setPitchBend(semitones) {
  bendCents = semitones * 100;
  events.emit('bend', semitones);
  if (!context) return;
  const now = context.currentTime;
  for (const voice of voices.values()) {
    for (const { oscillator, detune } of voice.partials) {
      oscillator.detune.setTargetAtTime(detune + bendCents, now, 0.01);
    }
  }
}

/** Vibrato depth from 0 to 1 (the modulation wheel). */
export function setModulation(amount) {
  events.emit('modulation', amount);
  if (context) vibratoGain.gain.setTargetAtTime(amount * MAX_VIBRATO_CENTS, context.currentTime, 0.03);
}

/** Play a General MIDI drum note (36 to 51 are the pads); each note has its own sound, see `drums.js`. */
export function playDrum(note, velocity = 100) {
  const ctx = getAudioContext();
  if (!ctx) return;
  playDrumNote(ctx, buses.pads, note, 0.15 + (velocity / 127) * 0.6);
}

/** Schedule one metronome click at an AudioContext time. The first beat of a bar gets a higher pitch. */
export function scheduleClick(time, accent) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = 'square';
  oscillator.frequency.value = accent ? 1600 : 1000;
  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.exponentialRampToValueAtTime(0.35, time + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.045);
  oscillator.connect(gain);
  gain.connect(buses.click);
  oscillator.start(time);
  oscillator.stop(time + 0.06);
}

/** Silence everything and reset sustain, pitch bend and modulation. */
export function stopAllSound() {
  sustainOn = false;
  events.emit('sustain', false);
  for (const midi of [...voices.keys()]) {
    events.emit('note:lit', { midi, on: false });
    stopVoice(midi);
  }
  if (bendCents) setPitchBend(0);
  if (context && vibratoGain.gain.value) setModulation(0);
}
