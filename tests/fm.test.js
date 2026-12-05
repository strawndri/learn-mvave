import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ALGORITHMS, TOPOLOGIES, algorithmTopology, velocityToIndexScale } from '../src/audio/fm.js';
import { BANK_IDS, BANKS, getPatch } from '../src/content/index.js';

const isNumber = (value) => typeof value === 'number' && Number.isFinite(value);

test('there are 8 banks of 8 patches: A to D like the keyboard, E to H extras of the site', () => {
  assert.deepEqual(BANKS.map((bank) => bank.id), BANK_IDS);
  assert.deepEqual(BANK_IDS, ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']);
  for (const bank of BANKS) assert.equal(bank.patches.length, 8, `bank ${bank.id}`);
  assert.deepEqual(BANKS.filter((bank) => bank.extra).map((bank) => bank.id), ['E', 'F', 'G', 'H']);
  assert.equal(getPatch(3, 7), BANKS[3].patches[7]);
  assert.equal(getPatch(7, 7), BANKS[7].patches[7]);
});

test('every FM patch has a name and the parameters the engine needs', () => {
  const names = new Set();
  for (const bank of BANKS) {
    for (const patch of bank.patches) {
      if (patch.engine === 'analog') {
        names.add(patch.name);
        continue; // checked in analog.test.js
      }
      const where = `${bank.id}: ${patch.name}`;
      assert.ok(typeof patch.name === 'string' && patch.name.length > 0, where);
      names.add(patch.name);
      assert.ok(Number.isInteger(patch.algorithm) && patch.algorithm >= 1 && patch.algorithm <= 32, `${where} algorithm`);
      assert.ok(isNumber(patch.feedback) && patch.feedback >= 0 && patch.feedback <= 1, `${where} feedback`);
      assert.equal(patch.ops.length, 3, `${where} ops`);
      for (const op of patch.ops) {
        assert.ok(isNumber(op.ratio) && op.ratio > 0, `${where} ratio`);
        assert.ok(isNumber(op.level) && op.level >= 0 && op.level <= 1, `${where} level`);
        assert.ok(isNumber(op.detune), `${where} detune`);
      }
      const { attack, decay, sustain, release } = patch.env;
      for (const seconds of [attack, decay, release]) assert.ok(isNumber(seconds) && seconds > 0, `${where} env`);
      assert.ok(sustain >= 0 && sustain <= 1, `${where} sustain`);
      assert.ok(patch.mod.decay > 0 && patch.mod.sustain >= 0 && patch.mod.sustain <= 1, `${where} mod`);
      assert.ok([-1, 0, 1].includes(patch.octave), `${where} octave`);
    }
  }
  assert.equal(names.size, 64, 'patch names are unique');
});

test('every algorithm from 1 to 32 maps to a known topology', () => {
  assert.equal(Object.keys(ALGORITHMS).length, 32);
  for (let n = 1; n <= 32; n++) {
    assert.ok(ALGORITHMS[n] in TOPOLOGIES, `algorithm ${n}`);
    const topology = algorithmTopology(n);
    assert.ok(topology.carriers.includes(0), `algorithm ${n} has the main carrier`);
    for (const [from, to] of topology.routes) {
      assert.ok(from !== to && from >= 0 && from < 3 && to >= 0 && to < 3, `algorithm ${n} route`);
      assert.ok(!topology.carriers.includes(from), `algorithm ${n}: a modulator is not also a carrier`);
    }
  }
  assert.equal(algorithmTopology(1).name, 'stack');
  assert.equal(algorithmTopology(32).name, 'additive');
  assert.equal(algorithmTopology(99).name, algorithmTopology(32).name);
  assert.equal(algorithmTopology(0).name, algorithmTopology(1).name);
  assert.deepEqual(new Set(Object.values(ALGORITHMS)), new Set(Object.keys(TOPOLOGIES)));
});

test('a harder key press gives a brighter sound', () => {
  assert.ok(velocityToIndexScale(127) > velocityToIndexScale(40));
  assert.equal(velocityToIndexScale(127), 1);
});
