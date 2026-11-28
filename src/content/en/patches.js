/**
 * The internal sound presets of the SMK-37 Pro: 4 banks (A to D) of 8 patches.
 *
 * These are EXAMPLE sounds in DX-7 style made for this app. The keyboard manual does not list
 * its preset names, so the real names and sounds may differ.
 *
 * Patch parameters (read by src/audio/fm.js):
 *   algorithm  1..32, which operator modulates which (see ALGORITHMS in fm.js)
 *   feedback   0..1, the top operator modulating itself
 *   ops        3 operators [C, M1, M2]: ratio (× note frequency), level (0..1: loudness for a
 *              carrier, modulation depth for a modulator), detune in cents (optional)
 *   env        amplitude envelope: attack, decay, release in seconds; sustain 0..1
 *   mod        modulation envelope: the brightness falls to `sustain` (0..1) over `decay` seconds
 *   octave     where the demo phrase is played (-1 low, 0 middle, 1 high)
 */

const op = (ratio, level, detune = 0) => ({ ratio, level, detune });
const env = (attack, decay, sustain, release) => ({ attack, decay, sustain, release });
const mod = (decay, sustain) => ({ decay, sustain });

export const BANK_IDS = ['A', 'B', 'C', 'D'];

export const BANKS = [
  {
    id: 'A',
    name: 'Keys',
    patches: [
      { name: 'Electric piano', algorithm: 5, feedback: 0.1, ops: [op(1, 0.8), op(1, 0.22), op(14, 0.12)], env: env(0.003, 1.8, 0.15, 0.5), mod: mod(0.6, 0.25), octave: 0 },
      { name: 'Bright piano', algorithm: 7, feedback: 0, ops: [op(1, 0.9), op(1, 0.3), op(3, 0.08, 4)], env: env(0.002, 1.4, 0.1, 0.4), mod: mod(0.5, 0.3), octave: 0 },
      { name: 'Clavinet', algorithm: 1, feedback: 0.35, ops: [op(1, 0.8), op(3, 0.35), op(1, 0.2)], env: env(0.002, 0.6, 0.2, 0.08), mod: mod(0.3, 0.4), octave: 0 },
      { name: 'Harpsichord', algorithm: 8, feedback: 0.3, ops: [op(1, 0.8), op(4, 0.3), op(1, 0.25)], env: env(0.001, 1.2, 0, 0.15), mod: mod(0.8, 0.5), octave: 0 },
      { name: 'Vibraphone', algorithm: 5, feedback: 0, ops: [op(1, 0.8), op(4, 0.12), op(10, 0.08)], env: env(0.002, 2.5, 0.2, 1.2), mod: mod(0.4, 0.1), octave: 1 },
      { name: 'Marimba', algorithm: 7, feedback: 0, ops: [op(1, 0.9), op(3.5, 0.25), op(10, 0.06)], env: env(0.002, 0.5, 0, 0.3), mod: mod(0.12, 0), octave: 0 },
      { name: 'Celesta', algorithm: 5, feedback: 0, ops: [op(2, 0.8), op(7, 0.1), op(8, 0.15)], env: env(0.002, 1.5, 0, 0.8), mod: mod(0.3, 0.2), octave: 1 },
      { name: 'Organ', algorithm: 32, feedback: 0.15, ops: [op(1, 0.7), op(2, 0.45), op(4, 0.3)], env: env(0.01, 0.1, 1, 0.08), mod: mod(1, 1), octave: 0 },
    ],
  },
  {
    id: 'B',
    name: 'Bass and leads',
    patches: [
      { name: 'Synth bass', algorithm: 1, feedback: 0.4, ops: [op(1, 1), op(1, 0.3), op(1, 0.2)], env: env(0.003, 0.5, 0.5, 0.1), mod: mod(0.25, 0.3), octave: -1 },
      { name: 'Slap bass', algorithm: 2, feedback: 0.6, ops: [op(0.5, 1), op(1, 0.35), op(3, 0.15)], env: env(0.002, 0.4, 0.3, 0.1), mod: mod(0.12, 0.2), octave: -1 },
      { name: 'Wood bass', algorithm: 7, feedback: 0, ops: [op(1, 1), op(1, 0.18), op(5, 0.04)], env: env(0.008, 0.9, 0.1, 0.2), mod: mod(0.2, 0.2), octave: -1 },
      { name: 'Sub bass', algorithm: 32, feedback: 0, ops: [op(1, 1), op(2, 0.15), op(0.5, 0.4)], env: env(0.01, 0.4, 0.8, 0.15), mod: mod(1, 1), octave: -1 },
      { name: 'Square lead', algorithm: 3, feedback: 0, ops: [op(1, 0.8), op(2, 0.3), op(1, 0.05)], env: env(0.01, 0.3, 0.8, 0.15), mod: mod(0.5, 0.8), octave: 0 },
      { name: 'Saw lead', algorithm: 2, feedback: 0.85, ops: [op(1, 0.8), op(1, 0.2), op(1, 0.25)], env: env(0.01, 0.4, 0.8, 0.15), mod: mod(0.5, 0.8), octave: 0 },
      { name: 'Sync lead', algorithm: 9, feedback: 0.2, ops: [op(1, 0.8), op(3, 0.35), op(1.5, 0.2, 7)], env: env(0.01, 0.6, 0.7, 0.2), mod: mod(0.8, 0.4), octave: 0 },
      { name: 'Whistle lead', algorithm: 20, feedback: 0, ops: [op(2, 0.7), op(1, 0.05), op(4, 0.15)], env: env(0.06, 0.3, 0.9, 0.25), mod: mod(1, 1), octave: 1 },
    ],
  },
  {
    id: 'C',
    name: 'Brass, strings and pads',
    patches: [
      { name: 'Brass section', algorithm: 18, feedback: 0.5, ops: [op(1, 0.9), op(1, 0.3), op(1, 0.15, 5)], env: env(0.07, 0.6, 0.75, 0.2), mod: mod(0.5, 0.6), octave: 0 },
      { name: 'Trumpet', algorithm: 16, feedback: 0.35, ops: [op(1, 0.9), op(1, 0.35), op(2, 0.1)], env: env(0.04, 0.4, 0.8, 0.12), mod: mod(0.3, 0.55), octave: 0 },
      { name: 'Strings', algorithm: 22, feedback: 0.3, ops: [op(1, 0.8), op(1, 0.12), op(1, 0.6, 8)], env: env(0.35, 1, 0.85, 0.8), mod: mod(1, 0.8), octave: 0 },
      { name: 'Slow strings', algorithm: 22, feedback: 0.2, ops: [op(1, 0.8), op(2, 0.08), op(1, 0.6, -9)], env: env(1.2, 1.5, 0.9, 1.5), mod: mod(1.5, 0.8), octave: 0 },
      { name: 'Warm pad', algorithm: 27, feedback: 0.1, ops: [op(1, 0.8), op(1, 0.12), op(2, 0.4, 6)], env: env(0.8, 2, 0.85, 2), mod: mod(2, 0.6), octave: 0 },
      { name: 'Glass pad', algorithm: 5, feedback: 0, ops: [op(1, 0.8), op(3, 0.15), op(5, 0.25, 4)], env: env(0.6, 2, 0.7, 2), mod: mod(2, 0.4), octave: 0 },
      { name: 'Choir', algorithm: 12, feedback: 0.15, ops: [op(1, 0.85), op(2, 0.1), op(1, 0.06, 7)], env: env(0.4, 1, 0.85, 1), mod: mod(1, 0.9), octave: 0 },
      { name: 'Sweep pad', algorithm: 2, feedback: 0.4, ops: [op(1, 0.8), op(0.5, 0.05), op(1, 0.35)], env: env(1, 3, 0.8, 2.5), mod: mod(3, 0.1), octave: 0 },
    ],
  },
  {
    id: 'D',
    name: 'Bells and effects',
    patches: [
      { name: 'Tubular bells', algorithm: 5, feedback: 0, ops: [op(1, 0.8), op(3.5, 0.3), op(2.76, 0.4)], env: env(0.002, 4, 0, 3), mod: mod(2, 0.3), octave: 0 },
      { name: 'Church bell', algorithm: 1, feedback: 0, ops: [op(1, 0.9), op(1.41, 0.4), op(3.98, 0.15)], env: env(0.002, 5, 0, 4), mod: mod(3, 0.2), octave: -1 },
      { name: 'Glockenspiel', algorithm: 5, feedback: 0, ops: [op(1, 0.8), op(5, 0.2), op(3.5, 0.3)], env: env(0.001, 1.6, 0, 1), mod: mod(0.4, 0.1), octave: 1 },
      { name: 'Music box', algorithm: 7, feedback: 0, ops: [op(1, 0.85), op(7, 0.12), op(4, 0.06)], env: env(0.001, 1.2, 0, 0.8), mod: mod(0.3, 0), octave: 1 },
      { name: 'Metal hit', algorithm: 2, feedback: 0.7, ops: [op(1, 0.8), op(1.41, 0.6), op(2.37, 0.5)], env: env(0.001, 1.5, 0, 1), mod: mod(0.8, 0.1), octave: 0 },
      { name: 'Dark drone', algorithm: 4, feedback: 0.5, ops: [op(1, 0.8), op(0.25, 0.7), op(0.5, 0.4)], env: env(0.02, 2, 0.4, 1.5), mod: mod(2.5, 0), octave: 0 },
      { name: 'Noise wind', algorithm: 2, feedback: 1, ops: [op(1, 0.6), op(1.01, 0.5), op(1, 0.9)], env: env(0.8, 2, 0.6, 2), mod: mod(2, 0.7), octave: 0 },
      { name: 'Laser zap', algorithm: 1, feedback: 0.3, ops: [op(1, 0.8), op(8, 0.9), op(0.5, 0.6)], env: env(0.001, 0.4, 0, 0.1), mod: mod(0.15, 0), octave: 1 },
    ],
  },
];

/** The patch at a bank (0..3) and an index (0..7). */
export const getPatch = (bank, index) => BANKS[bank]?.patches[index];
