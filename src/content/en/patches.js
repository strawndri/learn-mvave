/**
 * The internal sound presets of the SMK-37 Pro: 4 banks (A to D) of 8 patches, plus 4 extra banks (E to H).
 *
 * These are EXAMPLE sounds in DX-7 style made for this app. The keyboard manual does not list
 * its preset names, so the real names and sounds may differ.
 *
 * Banks E to H (`extra: true`) exist only on this site. E and F are analog-style synth leads, basses
 * and pads for songs like "Axel F", which FM with three operators plays badly. G has voices (formant
 * filters, see `formant` in src/audio/analog.js) and H has plucked and blown instruments from around
 * the world. Analog patches have `engine: 'analog'` and the parameters described in
 * src/audio/analog.js; the others are FM patches like A to D.
 *
 * FM patch parameters (read by src/audio/fm.js):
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

const saw = (level, octave = 0, detune = 0) => ({ wave: 'sawtooth', level, octave, detune });
const wave = (name, level, octave = 0, detune = 0) => ({ wave: name, level, octave, detune });

export const BANK_IDS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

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
  {
    id: 'E',
    name: 'Synth leads',
    extra: true,
    patches: [
      // The "Axel F" lead: saw and pulse through a resonant filter that snaps open and shut on
      // every note (the rubbery "bwip"), one note at a time with a quick glide between them.
      {
        name: 'Rubber lead', engine: 'analog', mono: true, glide: 0.05, octave: 0, level: 0.9,
        osc: [saw(0.8), wave('pulse25', 0.6, 0, 7), wave('square', 0.35, -1)],
        filter: { cutoff: 900, resonance: 6, envAmount: 4200, decay: 0.18, sustain: 0.25, keyTrack: 0.5 },
        env: env(0.004, 0.25, 0.85, 0.08),
        pitchEnv: { amount: 0.7, decay: 0.03 },
      },
      {
        name: '80s lead', engine: 'analog', mono: true, glide: 0.03, octave: 0, level: 1,
        osc: [wave('pulse25', 0.7), saw(0.6, 0, -9)],
        filter: { cutoff: 2200, resonance: 2, envAmount: 3000, decay: 0.3, sustain: 0.5, keyTrack: 0.4 },
        env: env(0.006, 0.3, 0.8, 0.15),
      },
      {
        name: 'Supersaw', engine: 'analog', octave: 0, level: 1,
        osc: [saw(0.8), saw(0.35, -1)],
        unison: { voices: 5, spread: 22 },
        filter: { cutoff: 6000, resonance: 0.8, keyTrack: 0.3 },
        env: env(0.01, 0.4, 0.9, 0.3),
      },
      {
        name: 'Chiptune', engine: 'analog', octave: 1, level: 1,
        osc: [wave('pulse12', 1)],
        filter: { cutoff: 16000, resonance: 0.7 },
        env: env(0.002, 0.1, 0.8, 0.03),
      },
      {
        name: 'Acid lead', engine: 'analog', mono: true, glide: 0.08, octave: 0, level: 0.65,
        osc: [saw(1)],
        filter: { cutoff: 500, resonance: 12, envAmount: 3500, decay: 0.2, sustain: 0.1, keyTrack: 0.5 },
        env: env(0.003, 0.25, 0.8, 0.08),
      },
      {
        name: 'Synth brass', engine: 'analog', octave: 0, level: 1,
        osc: [saw(0.7, 0, -8), saw(0.7, 0, 8)],
        filter: { cutoff: 700, resonance: 1.5, envAmount: 3000, attack: 0.06, decay: 0.5, sustain: 0.4, keyTrack: 0.5 },
        env: env(0.04, 0.4, 0.8, 0.25),
      },
      {
        name: 'Soft lead', engine: 'analog', mono: true, glide: 0.06, octave: 0, level: 1,
        osc: [wave('triangle', 0.9), wave('sine', 0.4, 1)],
        filter: { cutoff: 4000, resonance: 0.7 },
        env: env(0.03, 0.3, 0.85, 0.25),
      },
      {
        name: 'Pluck', engine: 'analog', octave: 0, level: 1.25,
        osc: [saw(0.8), wave('pulse25', 0.5, 0, 5)],
        filter: { cutoff: 400, resonance: 3, envAmount: 5000, decay: 0.25, sustain: 0, keyTrack: 0.6 },
        env: env(0.002, 0.45, 0, 0.3),
      },
    ],
  },
  {
    id: 'F',
    name: 'Synth basses and pads',
    extra: true,
    patches: [
      {
        name: 'Analog bass', engine: 'analog', mono: true, glide: 0.02, octave: -1, level: 1,
        osc: [saw(0.8), wave('square', 0.6, -1)],
        filter: { cutoff: 300, resonance: 3, envAmount: 1500, decay: 0.2, sustain: 0.2, keyTrack: 0.3 },
        env: env(0.003, 0.3, 0.7, 0.08),
      },
      {
        name: 'Acid bass', engine: 'analog', mono: true, glide: 0.07, octave: -1, level: 0.62,
        osc: [saw(1)],
        filter: { cutoff: 250, resonance: 14, envAmount: 2500, decay: 0.18, sustain: 0.05, keyTrack: 0.3 },
        env: env(0.002, 0.2, 0.8, 0.06),
      },
      {
        name: 'Reese bass', engine: 'analog', mono: true, octave: -1, level: 0.9,
        osc: [saw(0.7, 0, -12), saw(0.7, 0, 12), wave('sine', 0.6, -1)],
        filter: { cutoff: 500, resonance: 1.5, keyTrack: 0.3 },
        env: env(0.01, 0.3, 0.9, 0.15),
      },
      {
        name: 'Pulse bass', engine: 'analog', mono: true, octave: -1, level: 1,
        osc: [wave('pulse25', 0.8), wave('square', 0.5, -1)],
        filter: { cutoff: 600, resonance: 2, envAmount: 1200, decay: 0.15, sustain: 0.3, keyTrack: 0.3 },
        env: env(0.002, 0.25, 0.6, 0.06),
      },
      {
        name: 'Analog pad', engine: 'analog', octave: 0, level: 1,
        osc: [saw(0.7), wave('pulse25', 0.5, 0, 6)],
        unison: { voices: 3, spread: 12 },
        filter: { cutoff: 1200, resonance: 1, envAmount: 800, attack: 0.6, decay: 1.5, sustain: 0.6, keyTrack: 0.3 },
        env: env(0.5, 1.5, 0.85, 1.5),
      },
      {
        name: '80s strings', engine: 'analog', octave: 0, level: 1,
        osc: [saw(1)],
        unison: { voices: 5, spread: 18 },
        filter: { cutoff: 2500, resonance: 0.8, keyTrack: 0.3 },
        env: env(0.25, 1, 0.9, 0.8),
      },
      {
        name: 'Slow sweep pad', engine: 'analog', octave: 0, level: 0.8,
        osc: [saw(0.7), wave('square', 0.4, 0, 7)],
        unison: { voices: 3, spread: 10 },
        filter: { cutoff: 300, resonance: 6, envAmount: 4000, attack: 2.5, decay: 3, sustain: 0.3, keyTrack: 0.2 },
        env: env(0.8, 2, 0.85, 2),
      },
      {
        name: 'Arp pluck', engine: 'analog', octave: 0, level: 1.3,
        osc: [wave('pulse25', 0.8), saw(0.5, 0, 5)],
        filter: { cutoff: 600, resonance: 4, envAmount: 4000, decay: 0.12, sustain: 0, keyTrack: 0.5 },
        env: env(0.001, 0.25, 0, 0.15),
      },
    ],
  },
  {
    id: 'G',
    name: 'Voices and fun',
    extra: true,
    patches: [
      // A high, cartoon-like talking voice: a quick "uá" (two vowels), a pitch that starts a little
      // flat and rises to the note, a short slide between notes and a vibrato that begins after an instant.
      {
        name: 'Cartoon voice', engine: 'analog', mono: true, glide: 0.04, octave: 1, level: 1,
        osc: [saw(0.8), wave('pulse25', 0.35, 0, 6)],
        formant: { vowels: ['u', 'a'], time: 0.07, shift: 1.3, width: 1.6 },
        vibrato: { rate: 6.5, depth: 30, delay: 0.15 },
        pitchEnv: { amount: -2, decay: 0.06 },
        filter: { cutoff: 9000, resonance: 0.7 },
        env: env(0.012, 0.2, 0.9, 0.08),
      },
      {
        name: 'Choir aah', engine: 'analog', octave: 0, level: 1,
        osc: [saw(0.8), saw(0.3, -1)],
        unison: { voices: 4, spread: 14 },
        formant: { vowels: ['a'], shift: 1, width: 1.5 },
        vibrato: { rate: 5.2, depth: 12, delay: 0.4 },
        filter: { cutoff: 7000, resonance: 0.7 },
        env: env(0.4, 1, 0.9, 0.8),
      },
      {
        name: 'Choir ooh', engine: 'analog', octave: 0, level: 1.9,
        osc: [saw(0.8), saw(0.3, -1)],
        unison: { voices: 4, spread: 14 },
        formant: { vowels: ['u'], shift: 1, width: 1.5 },
        vibrato: { rate: 5, depth: 12, delay: 0.4 },
        filter: { cutoff: 6000, resonance: 0.7 },
        env: env(0.45, 1, 0.9, 0.9),
      },
      // A fixed vowel and a hard square wave, with no vibrato and no slide: a speech synthesizer.
      {
        name: 'Robot voice', engine: 'analog', mono: true, octave: 0, level: 0.67,
        osc: [wave('square', 0.8), wave('pulse25', 0.4, -1)],
        formant: { vowels: ['e'], shift: 0.9, width: 1.2 },
        filter: { cutoff: 5000, resonance: 0.7 },
        env: env(0.005, 0.1, 0.95, 0.05),
      },
      // The vowel moves slowly from "uu" to "aa" on every note, like a mouth opening.
      {
        name: 'Talk box', engine: 'analog', mono: true, glide: 0.03, octave: 0, level: 1,
        osc: [saw(0.8), wave('pulse25', 0.4, 0, 5)],
        formant: { vowels: ['u', 'a'], time: 0.3, shift: 1, width: 1.4 },
        filter: { cutoff: 6000, resonance: 0.7 },
        env: env(0.01, 0.2, 0.9, 0.12),
      },
      {
        name: 'Kazoo', engine: 'analog', mono: true, glide: 0.02, octave: 0, level: 1,
        osc: [saw(0.7), wave('pulse12', 0.6, 0, 4)],
        formant: { vowels: ['e'], shift: 1.1, width: 2 },
        vibrato: { rate: 5.5, depth: 18, delay: 0.1 },
        filter: { cutoff: 5000, resonance: 1.5 },
        env: env(0.015, 0.2, 0.9, 0.08),
      },
      // A sine that slides a lot between notes, with a wobble that grows after the start.
      {
        name: 'Theremin', engine: 'analog', mono: true, glide: 0.15, octave: 0, level: 0.7,
        osc: [wave('sine', 0.9), wave('triangle', 0.2)],
        vibrato: { rate: 6, depth: 30, delay: 0.3 },
        filter: { cutoff: 3500, resonance: 0.7 },
        env: env(0.06, 0.2, 0.95, 0.15),
      },
      {
        name: 'Ocarina', engine: 'analog', octave: 1, level: 0.88,
        osc: [wave('sine', 0.9), wave('sine', 0.1, 1)],
        vibrato: { rate: 5, depth: 10, delay: 0.3 },
        pitchEnv: { amount: -0.3, decay: 0.08 },
        filter: { cutoff: 3500, resonance: 0.7 },
        env: env(0.05, 0.2, 0.9, 0.15),
      },
    ],
  },
  {
    id: 'H',
    name: 'World and plucks',
    extra: true,
    patches: [
      { name: 'Kalimba', algorithm: 7, feedback: 0, ops: [op(1, 0.85), op(5.4, 0.14), op(3, 0.04)], env: env(0.001, 1.4, 0, 0.7), mod: mod(0.12, 0.05), octave: 0 },
      { name: 'Steel drum', algorithm: 5, feedback: 0, ops: [op(1, 1), op(2, 0.28), op(3, 0.2, 3)], env: env(0.002, 1, 0.1, 0.6), mod: mod(0.5, 0.3), octave: 0 },
      {
        name: 'Koto', engine: 'analog', octave: 0, level: 1,
        osc: [saw(0.8), wave('pulse12', 0.5)],
        filter: { cutoff: 700, resonance: 4, envAmount: 4500, decay: 0.2, sustain: 0, keyTrack: 0.7 },
        env: env(0.001, 0.9, 0, 0.35),
        pitchEnv: { amount: 0.4, decay: 0.03 },
      },
      // The buzz of a sitar comes from a narrow pulse and a resonant filter that stays a little open.
      {
        name: 'Sitar', engine: 'analog', octave: 0, level: 0.65,
        osc: [wave('pulse12', 0.8), saw(0.5, 0, 9)],
        filter: { cutoff: 900, resonance: 8, envAmount: 3000, decay: 0.6, sustain: 0.15, keyTrack: 0.6 },
        env: env(0.002, 1.8, 0, 0.5),
        pitchEnv: { amount: -0.3, decay: 0.05 },
      },
      {
        name: 'Banjo', engine: 'analog', octave: 0, level: 1.3,
        osc: [wave('pulse25', 0.8), saw(0.5, 0, 4)],
        filter: { cutoff: 1500, resonance: 2, envAmount: 4500, decay: 0.1, sustain: 0, keyTrack: 0.6 },
        env: env(0.001, 0.5, 0, 0.15),
      },
      {
        name: 'Harp', engine: 'analog', octave: 0, level: 0.82,
        osc: [wave('triangle', 0.9), wave('sine', 0.35, 1)],
        filter: { cutoff: 1500, resonance: 0.8, envAmount: 2500, decay: 0.35, sustain: 0, keyTrack: 0.6 },
        env: env(0.002, 2, 0, 0.8),
      },
      {
        name: 'Pan flute', engine: 'analog', octave: 1, level: 0.88,
        osc: [wave('sine', 0.9), wave('triangle', 0.25, 1)],
        vibrato: { rate: 5, depth: 8, delay: 0.4 },
        pitchEnv: { amount: -0.5, decay: 0.1 },
        filter: { cutoff: 3000, resonance: 0.7 },
        env: env(0.08, 0.2, 0.9, 0.2),
      },
      // Two reeds a little out of tune with each other (the "musette" shimmer) plus one an octave down.
      {
        name: 'Accordion', engine: 'analog', octave: 0, level: 0.82,
        osc: [saw(0.7), wave('pulse25', 0.5), wave('square', 0.3, -1)],
        unison: { voices: 2, spread: 10 },
        filter: { cutoff: 2800, resonance: 1.5, keyTrack: 0.3 },
        env: env(0.04, 0.1, 1, 0.08),
      },
    ],
  },
];

/** The patch at a bank (0..7) and an index (0..7). */
export const getPatch = (bank, index) => BANKS[bank]?.patches[index];
