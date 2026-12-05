import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  ANALOG_WAVES, FORMANTS, FORMANT_BANDWIDTHS, FORMANT_GAINS, formantFrequencies, formantMakeup, formantQ, formantResponse, formantVowels,
  harmonicAmplitudes, oscillatorGains, pulseCoefficients, trackedCutoff, unisonDetunes, vibratoDepth, waveRms,
} from '../src/audio/analog.js';
import { BANKS } from '../src/content/index.js';

const isNumber = (value) => typeof value === 'number' && Number.isFinite(value);
const close = (actual, expected, tolerance, message) => assert.ok(Math.abs(actual - expected) <= tolerance, `${message}: ${actual} vs ${expected}`);

test('a 50% pulse has the odd harmonics of a square wave', () => {
  const { real, imag } = pulseCoefficients(0.5, 8);
  assert.equal(real[0], 0);
  close(imag[1], 4 / Math.PI, 1e-6, 'first harmonic');
  close(imag[2], 0, 1e-6, 'no even harmonics');
  close(imag[3], 4 / (3 * Math.PI), 1e-6, 'third harmonic');
});

test('narrow pulses are quieter than a square, so their gain is raised', () => {
  close(waveRms('pulse25'), 0.5, 0.1, 'a 25% pulse is a bit quieter than a saw');
  assert.ok(waveRms('pulse12') < waveRms('pulse25'));
  assert.ok(waveRms('pulse25') < waveRms('square'));
  assert.throws(() => waveRms('noise'));
});

test('unison voices spread evenly and one voice is not detuned', () => {
  assert.deepEqual(unisonDetunes(1, 20), [0]);
  assert.deepEqual(unisonDetunes(3, 20), [-20, 0, 20]);
  assert.deepEqual(unisonDetunes(undefined, 20), [0]);
});

test('key tracking follows the note and stays in the audible range', () => {
  assert.equal(trackedCutoff(1000, 261.63, 0), 1000);
  close(trackedCutoff(1000, 523.26, 1), 2000, 1e-6, 'an octave up doubles the cutoff');
  assert.equal(trackedCutoff(19000, 4000, 1), 20000);
});

test('layering oscillators does not make a patch louder', () => {
  const one = oscillatorGains({ osc: [{ wave: 'sawtooth', level: 1 }] });
  const two = oscillatorGains({ osc: [{ wave: 'sawtooth', level: 1 }, { wave: 'sawtooth', level: 1 }] });
  close(two[0], one[0] / Math.SQRT2, 1e-9, 'two equal layers');
  const stack = oscillatorGains({ osc: [{ wave: 'sawtooth', level: 1 }], unison: { voices: 4 } });
  close(stack[0], one[0] / 2, 1e-9, 'four unison voices');
});

test('every analog patch has the parameters the engine needs', () => {
  const analog = BANKS.flatMap((bank) => bank.patches.map((patch) => ({ bank, patch }))).filter(({ patch }) => patch.engine === 'analog');
  assert.equal(analog.length, 30);
  for (const { bank, patch } of analog) {
    const where = `${bank.id}: ${patch.name}`;
    assert.ok(bank.extra, `${where} is in an extra bank`);
    assert.ok(patch.osc.length >= 1, `${where} osc`);
    for (const osc of patch.osc) {
      assert.ok(ANALOG_WAVES.includes(osc.wave), `${where} wave ${osc.wave}`);
      assert.ok(isNumber(osc.level) && osc.level > 0 && osc.level <= 1, `${where} level`);
      assert.ok(Number.isInteger(osc.octave) && Math.abs(osc.octave) <= 2, `${where} octave`);
    }
    const { cutoff, resonance } = patch.filter;
    assert.ok(cutoff >= 30 && cutoff <= 20000 && resonance > 0, `${where} filter`);
    const { attack, decay, sustain, release } = patch.env;
    for (const seconds of [attack, decay, release]) assert.ok(isNumber(seconds) && seconds > 0, `${where} env`);
    assert.ok(sustain >= 0 && sustain <= 1, `${where} sustain`);
    assert.ok([-1, 0, 1].includes(patch.octave), `${where} octave`);
    if (patch.glide) assert.ok(patch.glide > 0 && patch.glide < 0.5, `${where} glide`);
    if (patch.formant) {
      for (const vowel of formantVowels(patch.formant)) assert.ok(vowel in FORMANTS, `${where} vowel ${vowel}`);
      assert.ok(formantVowels(patch.formant).length <= 2, `${where} at most two vowels`);
      const { shift = 1, width = 1, time = 0.08 } = patch.formant;
      assert.ok(shift >= 0.5 && shift <= 2 && width >= 0.5 && width <= 4 && time > 0 && time < 1, `${where} formant`);
    }
    if (patch.vibrato) {
      const { rate, depth, delay } = patch.vibrato;
      assert.ok(rate > 0 && rate <= 10 && depth > 0 && depth <= 100 && delay >= 0 && delay < 2, `${where} vibrato`);
    }
    for (const gain of oscillatorGains(patch)) assert.ok(isNumber(gain) && gain > 0, `${where} gain`);
  }
});

test('the formant table has three falling-in-level peaks per vowel and shift scales them', () => {
  for (const [vowel, [f1, f2, f3]] of Object.entries(FORMANTS)) assert.ok(f1 < f3 && f2 < f3 && f1 >= 200, `vowel ${vowel}`);
  assert.deepEqual(formantFrequencies('a'), [800, 1150, 2900]);
  assert.deepEqual(formantFrequencies('a', 1.5), [1200, 1725, 4350]);
  assert.throws(() => formantFrequencies('x'));
  assert.deepEqual(FORMANT_GAINS, [1, 0.5, 0.25]);
  close(formantQ(800, 0), 800 / FORMANT_BANDWIDTHS[0], 1e-9, 'Q is frequency over bandwidth');
  close(formantQ(800, 0, 2), formantQ(800, 0) / 2, 1e-9, 'a wider formant has a lower Q');
  assert.deepEqual(formantVowels({ vowels: 'a' }), ['a']);
  assert.deepEqual(formantVowels({ vowels: ['u', 'a'] }), ['u', 'a']);
});

test('the formant filters pass their own frequencies and cut the rest', () => {
  const centres = formantFrequencies('a');
  const qs = centres.map((hz, i) => formantQ(hz, i));
  close(formantResponse(800, [800], [10], [1]), 1, 1e-9, 'a bandpass has a peak gain of 1 at its centre');
  assert.ok(formantResponse(800, centres, qs) > 0.9, 'F1 is passed');
  assert.ok(formantResponse(100, centres, qs) < 0.2, 'a low note is cut');
  assert.ok(formantResponse(10000, centres, qs) < 0.1, 'a very high sound is cut');
});

test('harmonic amplitudes follow each wave', () => {
  assert.deepEqual(harmonicAmplitudes('sine', 3), [1, 0, 0]);
  assert.deepEqual(harmonicAmplitudes('sawtooth', 3), [1, 1 / 2, 1 / 3]);
  assert.deepEqual(harmonicAmplitudes('square', 4), [1, 0, 1 / 3, 0]);
  assert.deepEqual(harmonicAmplitudes('triangle', 3), [1, 0, 1 / 9]);
  close(harmonicAmplitudes('pulse25', 4)[0], Math.hypot(...[0, 1].map((k) => [pulseCoefficients(0.25, 4).real, pulseCoefficients(0.25, 4).imag][k][1])), 1e-9, 'pulse uses its Fourier series');
  assert.equal(harmonicAmplitudes('pulse12', 5).length, 5);
});

test('the formant makeup is 1 or more, bounded, and raises a bandpassed sound', () => {
  const patch = { osc: [{ wave: 'sawtooth', level: 1, octave: 0 }], formant: { vowels: ['a'] } };
  for (const hz of [130.81, 261.63, 523.25, 1046.5]) {
    const makeup = formantMakeup(patch, hz, 'a');
    assert.ok(makeup >= 1 && makeup <= 12, `makeup at ${hz} Hz: ${makeup}`);
  }
  assert.ok(formantMakeup(patch, 261.63, 'a') > 1.5, 'three narrow bands remove a lot of energy');
  const wide = { ...patch, formant: { vowels: ['a'], width: 3 } };
  assert.ok(formantMakeup(wide, 261.63, 'a') < formantMakeup(patch, 261.63, 'a'), 'wider bands let more through');
});

test('the own vibrato waits for its delay, then fades in to its depth', () => {
  const vibrato = { rate: 6, depth: 30, delay: 0.15 };
  assert.equal(vibratoDepth(vibrato, 0), 0);
  assert.equal(vibratoDepth(vibrato, 0.15), 0);
  const half = vibratoDepth(vibrato, 0.35);
  assert.ok(half > 0 && half < 30, 'ramping');
  assert.equal(vibratoDepth(vibrato, 5), 30);
});
