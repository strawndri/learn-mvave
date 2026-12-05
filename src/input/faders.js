import * as synth from '../audio/synth.js';
import { setMode, state as modes } from '../modes/performance.js';
import { events } from '../utils/events.js';
import { readStored, writeStored } from '../utils/storage.js';

/**
 * What each fader does on this site. The manual says the faders control things like volume or
 * pan in the music app, so here they are a small mixer, like the one in a DAW:
 *   faders 1-4: volume of the keys, the pads, the metronome and everything (master);
 *   faders 5-8 (FADER BANK): the FX page of the internal sound: cutoff, distortion, reverb, delay.
 *   All four effects are off with the fader down, so a row of faders at the bottom is a clean sound.
 *   Cutoff is upside down for that: fader down = filter open, fader up = more muffled.
 * The drawing and the real faders both end up in `setFader`, and the drawing reads the
 * positions back with `getFaderValue`, so the two always agree.
 * The 8 positions and the fader bank are saved, so the mix, the effects and the drawing are the
 * same after a reload.
 */
export const FADERS = [
  { mix: 'keys', screen: 'Keys Vol' }, { mix: 'pads', screen: 'Pads Vol' }, { mix: 'click', screen: 'Click Vol' }, { mix: 'master', screen: 'Master' },
  { fx: 'cutoff', screen: 'Cutoff' }, { fx: 'distortion', screen: 'Distortion' }, { fx: 'reverb', screen: 'Reverb' }, { fx: 'delay', screen: 'Delay' },
];
const FADERS_PER_BANK = 4;

/** Where fader `index` (0..7) sits, 0 (bottom) to 1 (top). */
export function getFaderValue(index) {
  const fader = FADERS[index % FADERS.length];
  if (fader.mix) return synth.getMix()[fader.mix];
  const amount = synth.getSoundState().fx[fader.fx];
  return fader.fx === 'cutoff' ? 1 - amount : amount;
}

/** Move fader `index` (0..7) to `value` (0..1). */
export function setFader(index, value) {
  const fader = FADERS[index % FADERS.length];
  if (fader.mix) synth.setMix({ [fader.mix]: value });
  else synth.setFx({ [fader.fx]: fader.fx === 'cutoff' ? 1 - value : value });
}

// The drawing tells everyone through 'control:change'; the real faders do the same in midi-input.js.
events.on('control:change', ({ group, index, value }) => {
  if (group !== 'faders') return;
  // The real FADER BANK sends nothing by itself, only other CC numbers. So a real fader 5-8
  // switches the drawing to the second bank (and 1-4 back), and the drawing shows what moves.
  const bank = Math.floor((index % FADERS.length) / FADERS_PER_BANK);
  if (modes.banks.faders !== bank) setMode('banks', { faders: bank });
  setFader(index, value);
});

// Put the faders back where they were on the last visit, then save every change.
// 'faders-v2': since the cutoff fader turned upside down. A save from before keeps everything but
// the cutoff, which starts clean: an old closed filter left the sound almost silent.
const CUTOFF_FADER = FADERS.findIndex((fader) => fader.fx === 'cutoff');
const older = readStored('faders', null);
if (Array.isArray(older) && readStored('faders-v2', null) === null) {
  writeStored('faders-v2', older.map((value, index) => (index === CUTOFF_FADER ? 0 : value)));
}
const saved = readStored('faders-v2', null);
if (Array.isArray(saved)) saved.forEach((value, index) => { if (index < FADERS.length && Number.isFinite(value)) setFader(index, value); });
events.on('sound:change', () => writeStored('faders-v2', FADERS.map((_, index) => getFaderValue(index))));

// The bank too: after a reload the drawing shows the faders that were moved last (1-4 or 5-8).
const savedBank = readStored('fader-bank', 0);
if (savedBank === 1) setMode('banks', { faders: 1 });
// Saved on every change, since the settings reset puts the banks back without a 'banks' event.
events.on('performance:change', () => writeStored('fader-bank', modes.banks.faders));
