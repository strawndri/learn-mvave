/**
 * A small FM voice in the style of the DX-7, the engine behind the SMK-37 Pro internal sound.
 *
 * This is a simplified copy, not an emulation:
 *   - 3 sine operators instead of 6: op 0 is the main carrier (C), op 1 and op 2 are the
 *     modulators M1 and M2 (op 2 can also be a second carrier in some topologies);
 *   - the 32 DX-7 algorithm numbers are mapped onto 5 real topologies (see ALGORITHMS below),
 *     so neighbouring numbers often sound the same;
 *   - modulation is frequency modulation on the oscillator frequency (the DX-7 uses phase
 *     modulation; for sine operators the result is close);
 *   - feedback sends the top operator back into its own frequency through a DelayNode. Web Audio
 *     needs a delay of at least one render block (128 samples) inside a loop, so this feedback is
 *     slower than the DX-7 one sample loop: low values add buzz, high values get noisy and rough.
 *
 * Only `createFmVoice` touches Web Audio, through the context it receives, so the pure parts of
 * this file can be imported and tested in node.
 */

/** Modulation index of a modulator at level 1 (deviation = index × modulator frequency). */
export const MAX_INDEX = 8;
/** Feedback deviation at feedback 1, as a multiple of the operator frequency. */
const MAX_FEEDBACK = 1.2;

/**
 * Topologies: `routes` are [from, to] pairs (operator `from` modulates operator `to`),
 * `carriers` are heard, `feedbackOp` is the operator that modulates itself.
 */
export const TOPOLOGIES = {
  stack: { carriers: [0], routes: [[2, 1], [1, 0]], feedbackOp: 2, diagram: 'M2 → M1 → C' },
  pair: { carriers: [0], routes: [[1, 0], [2, 0]], feedbackOp: 2, diagram: 'M1 + M2 → C' },
  split: { carriers: [0, 2], routes: [[1, 0]], feedbackOp: 1, diagram: 'M1 → C, plus M2 as a second carrier' },
  twin: { carriers: [0, 2], routes: [[1, 0], [1, 2]], feedbackOp: 1, diagram: 'M1 → C and M1 → M2 (two carriers)' },
  additive: { carriers: [0, 1, 2], routes: [], feedbackOp: 0, diagram: 'C + M1 + M2 (all carriers, like an organ)' },
};

/**
 * DX-7 algorithm number (1..32) -> topology. The grouping follows the shape of the real
 * algorithms: long stacks (1-4, 16-18), branches into one carrier (7-15), stacks side by side
 * (5-6, 26-31), one modulator feeding many carriers (19-25) and all carriers (32).
 */
export const ALGORITHMS = Object.fromEntries(Array.from({ length: 32 }, (_, i) => {
  const n = i + 1;
  let topology;
  if (n <= 4 || (n >= 16 && n <= 18)) topology = 'stack';
  else if (n <= 6 || (n >= 26 && n <= 31)) topology = 'split';
  else if (n <= 15) topology = 'pair';
  else if (n <= 25) topology = 'twin';
  else topology = 'additive';
  return [n, topology];
}));

/** The topology name and description for an algorithm number (clamped to 1..32). */
export function algorithmTopology(algorithm) {
  const n = Math.max(1, Math.min(32, Math.round(Number(algorithm) || 1)));
  const name = ALGORITHMS[n];
  return { name, ...TOPOLOGIES[name] };
}

/** How much of the modulation index a velocity (1..127) lets through: harder = brighter. */
export const velocityToIndexScale = (velocity) => 0.3 + 0.7 * Math.max(0, Math.min(1, velocity / 127));

/** Peak loudness for a velocity (1..127). */
export const velocityToPeak = (velocity) => 0.12 + 0.5 * Math.max(0, Math.min(1, velocity / 127)) ** 1.2;

/**
 * Build one sounding FM note and start it now.
 *   options: { destination, vibrato (GainNode with the LFO, or null), frequency, velocity,
 *              patch, algorithm, feedback, bendCents }
 * Returns { gain, partials: [{ oscillator, detune }], release, nodes }: `gain` is the output
 * (fade it to stop the note), `nodes` are disconnected when the note is cleaned up.
 */
export function createFmVoice(ctx, { destination, vibrato, frequency, velocity, patch, algorithm, feedback, bendCents = 0 }) {
  const now = ctx.currentTime;
  const topology = algorithmTopology(algorithm ?? patch.algorithm);
  const { attack, decay, sustain, release } = patch.env;
  const indexScale = velocityToIndexScale(velocity);
  const nodes = [];

  const output = ctx.createGain();
  output.connect(destination);
  const mix = ctx.createGain();
  mix.gain.value = 1 / Math.sqrt(topology.carriers.length);
  mix.connect(output);
  nodes.push(mix);

  const ops = patch.ops.map(({ ratio, level, detune = 0 }, index) => {
    const oscillator = ctx.createOscillator();
    const opFrequency = frequency * ratio;
    oscillator.frequency.value = opFrequency;
    oscillator.detune.value = detune + bendCents;
    if (vibrato) vibrato.connect(oscillator.detune);
    const out = ctx.createGain();
    oscillator.connect(out);
    nodes.push(out);
    return { oscillator, out, opFrequency, level, detune, index };
  });

  // Carriers: fixed level into the mix.
  for (const index of topology.carriers) {
    ops[index].out.gain.value = ops[index].level;
    ops[index].out.connect(mix);
  }

  // Modulators: the gain is the frequency deviation in Hz, shaped by the modulation envelope.
  const modulatorIndexes = new Set(topology.routes.map(([from]) => from));
  for (const from of modulatorIndexes) {
    const op = ops[from];
    const peak = op.level * MAX_INDEX * indexScale * op.opFrequency;
    const settle = peak * (patch.mod?.sustain ?? 1);
    const g = op.out.gain;
    g.setValueAtTime(0, now);
    g.linearRampToValueAtTime(peak, now + Math.max(0.002, attack));
    g.setTargetAtTime(settle, now + Math.max(0.002, attack), Math.max(0.01, (patch.mod?.decay ?? 1) / 3));
  }
  for (const [from, to] of topology.routes) ops[from].out.connect(ops[to].oscillator.frequency);

  // Feedback: the top operator modulates itself through a short delay.
  const amount = feedback ?? patch.feedback ?? 0;
  if (amount > 0) {
    const op = ops[topology.feedbackOp];
    const loopGain = ctx.createGain();
    loopGain.gain.value = amount * MAX_FEEDBACK * op.opFrequency;
    const delay = ctx.createDelay(0.01);
    delay.delayTime.value = 128 / ctx.sampleRate;
    op.oscillator.connect(loopGain);
    loopGain.connect(delay);
    delay.connect(op.oscillator.frequency);
    nodes.push(loopGain, delay);
  }

  // Amplitude envelope (ADSR; the release is applied when the note stops).
  const peak = velocityToPeak(velocity);
  const g = output.gain;
  g.setValueAtTime(0.0001, now);
  g.linearRampToValueAtTime(peak, now + Math.max(0.003, attack));
  g.setTargetAtTime(Math.max(0.0001, peak * sustain), now + Math.max(0.003, attack), Math.max(0.01, decay / 3));

  for (const { oscillator } of ops) oscillator.start(now);
  return {
    gain: output,
    partials: ops.map(({ oscillator, detune }) => ({ oscillator, detune })),
    release,
    nodes,
  };
}
