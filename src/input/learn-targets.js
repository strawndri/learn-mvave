import * as synth from '../audio/synth.js';
import { BANKS } from '../content/index.js';
import { ARP_MODES, CHORD_QUALITIES, CHORD_TYPES, RATES, SCALE_TYPES, setMode, state } from '../modes/performance.js';
import { getDevice } from '../state/settings.js';
import { events } from '../utils/events.js';
import { FADERS, getFaderValue } from './faders.js';
import { registerTarget } from './midi-learn.js';

/**
 * Every setting of the keyboard functions, the internal sound and the mixer, as a MIDI learn
 * target (see midi-learn.js). They live here, not in the panels, so a learned knob keeps working
 * on every page, and the strip, the dock and the side panels all point at the same ids.
 * The metronome and the "hear it" button register their own targets: they belong to the playground.
 */

const SMART_CHORD_TYPES = ['triad', '7th', '9th', 'random'];
const smk37 = () => getDevice().id === 'smk37';
const range = (min, max, read, write, step = 1) => ({ kind: 'range', min, max, step, read, write });
const toggle = (read, write) => ({ kind: 'toggle', read, write });
const select = (options, read, write) => ({ kind: 'select', options, read, write });

const set = (group) => (key) => (value) => setMode(group, { [key]: value });
const arp = set('arp');
const repeat = set('repeat');
const scale = set('scale');

const TARGETS = {
  octave: range(-3, 3, () => state.octave, (value) => setMode('octave', value)),
  transpose: range(-12, 12, () => state.transpose, (value) => setMode('transpose', value)),
  'velocity-keys': range(1, 4, () => state.velocity.keys, (keys) => setMode('velocity', { keys })),
  'velocity-pads': range(1, 4, () => state.velocity.pads, (pads) => setMode('velocity', { pads })),
  'bank-knobs': toggle(() => state.banks.knobs === 1, (on) => setMode('banks', { knobs: on ? 1 : 0 })),
  'bank-pads': toggle(() => state.banks.pads === 1, (on) => setMode('banks', { pads: on ? 1 : 0 })),

  arp: toggle(() => state.arp.on, arp('on')),
  'arp-mode': select(() => ARP_MODES, () => state.arp.mode, arp('mode')),
  'arp-rate': select(() => RATES, () => state.arp.rate, arp('rate')),
  'arp-octaves': range(1, 4, () => state.arp.octaves, arp('octaves')),
  'arp-gate': range(5, 100, () => state.arp.gate, arp('gate')),
  'arp-swing': range(50, 75, () => state.arp.swing, arp('swing')),
  'arp-tempo': range(30, 300, () => state.arp.tempo, arp('tempo')),
  'arp-latch': toggle(() => state.arp.latch, arp('latch')),

  repeat: toggle(() => state.repeat.on, repeat('on')),
  'repeat-rate': select(() => RATES, () => state.repeat.rate, repeat('rate')),
  'repeat-gate': range(5, 100, () => state.repeat.gate, repeat('gate')),
  'repeat-swing': range(50, 75, () => state.repeat.swing, repeat('swing')),
  'repeat-tempo': range(30, 300, () => state.repeat.tempo, repeat('tempo')),
  'repeat-latch': toggle(() => state.repeat.latch, repeat('latch')),

  scale: toggle(() => state.scale.on, scale('on')),
  'scale-base': select(() => Array.from({ length: 12 }, (_, pc) => pc), () => state.scale.base, (base) => scale('base')(Number(base))),
  'scale-type': select(() => (smk37() ? Object.keys(SCALE_TYPES) : ['major', 'minor']), () => state.scale.type, scale('type')),

  // The SMK-37 chord plays one quality on every key; the SMK-25 smart chord follows a key.
  chord: toggle(() => state.chord.on, (on) => setMode('chord', { on, mode: smk37() ? 'fixed' : 'key' })),
  'chord-quality': select(() => Object.keys(CHORD_QUALITIES), () => state.chord.quality, (quality) => setMode('chord', { quality, mode: 'fixed' })),
  'chord-type': select(() => (smk37() ? CHORD_TYPES.filter((type) => type !== 'random') : SMART_CHORD_TYPES), () => state.chord.type, (type) => setMode('chord', { type })),
  'chord-base': select(() => Array.from({ length: 12 }, (_, pc) => pc), () => state.chord.base, (base) => setMode('chord', { base: Number(base), mode: 'key' })),
  'chord-minor': toggle(() => state.chord.minor, (minor) => setMode('chord', { minor, mode: 'key' })),

  synth: toggle(() => synth.getSoundState().enabled, (on) => synth.setPatchEnabled(on)),
  'sound-bank': select(() => BANKS.map((_, index) => index), () => synth.getSoundState().bank, (bank) => {
    synth.setPatchEnabled(true);
    synth.selectPatch(Number(bank), synth.getSoundState().patch);
  }),
  'sound-patch': select(() => BANKS[synth.getSoundState().bank].patches.map((_, index) => index), () => synth.getSoundState().patch, (patch) => {
    synth.setPatchEnabled(true);
    synth.selectPatch(synth.getSoundState().bank, Number(patch));
  }),
  mono: toggle(() => synth.getSoundState().para.mono, (mono) => synth.setPara({ mono })),
  'para-algorithm': range(1, 32, () => synth.getSoundState().para.algorithm, (algorithm) => synth.setPara({ algorithm })),
  'para-feedback': range(0, 100, () => Math.round(synth.getSoundState().para.feedback * 100), (value) => synth.setPara({ feedback: value / 100 })),
  'para-volume': range(0, 100, () => Math.round(synth.getSoundState().para.volume * 100), (value) => synth.setPara({ volume: value / 100 })),
};

// The 8 faders of the mixer: through 'control:change', like a real fader, so the drawing follows.
FADERS.forEach((_, index) => {
  TARGETS[`fader-${index + 1}`] = range(0, 127, () => Math.round(getFaderValue(index) * 127), (value) => {
    events.emit('control:change', { group: 'faders', index, value: value / 127 });
  });
});

for (const [id, target] of Object.entries(TARGETS)) registerTarget(id, target);
