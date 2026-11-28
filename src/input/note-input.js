import * as synth from '../audio/synth.js';
import { padDown, padUp, playKey, releaseKey } from '../modes/performance.js';
import { events } from '../utils/events.js';

/**
 * Everything the player does goes through here, whatever the source
 * (on-screen keys, computer keyboard or a real MIDI keyboard): the sound plays
 * and the app is told through events so lessons and quizzes can react.
 *
 * The sound goes through `modes/performance.js`, which copies the keyboard's own functions
 * (octave, scale, chord, arpeggiator, note repeat...). The events keep the key that was pressed.
 */

// General MIDI drum notes 36..51 are used for the 16 pads (kick, snare, hats...).
export const FIRST_PAD_NOTE = 36;
export const PAD_COUNT = 16;

/** `source` is 'screen' (clicked on the drawing), 'computer' (computer keyboard) or 'midi' (the real keyboard). */
export function pressNote(midi, velocity = 100, source = 'midi') {
  playKey(midi, velocity);
  events.emit('note:on', { midi, velocity, source });
}

export function releaseNote(midi) {
  releaseKey(midi);
  events.emit('note:off', { midi });
}

/** One drum hit; `pad:lit` makes the pad flash on the drawing (also for note repeat hits). */
function playPad(index, velocity) {
  synth.playDrum(FIRST_PAD_NOTE + (index % PAD_COUNT), velocity);
  events.emit('pad:lit', { index });
}

/** A pad went down. With note repeat on, it keeps hitting until `releasePad`. */
export function pressPad(index, velocity = 100) {
  const used = padDown(index, velocity, playPad);
  events.emit('pad:hit', { index, velocity: used });
}

export function releasePad(index) {
  padUp(index);
}

/** A single hit (pad down and up at once). */
export function hitPad(index, velocity = 100) {
  pressPad(index, velocity);
  releasePad(index);
}
