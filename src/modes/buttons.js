import { events } from '../utils/events.js';
import { setMode, state } from './performance.js';

/**
 * What the function buttons on the drawing do when clicked. The ids are the labels printed on
 * the drawing (see `buttons.labels` and `screenButtons.labels` in geometry.js).
 *
 * Buttons that change how notes are played act here directly. Buttons that open a whole tool
 * (PATCH, PARA, FX, GLOBE, SEQ...) only emit 'device:button' ({ id }): the sound engine and the
 * widgets listen for it.
 */

// Like on the keyboard: while Latch is on, ARP and NOTE REPEAT do not turn off. Turn Latch off first.
const toggle = (group) => () => {
  if (state[group].on && state[group].latch) return;
  setMode(group, { on: !state[group].on });
};
const shiftOctave = (step) => () => setMode('octave', state.octave + step);
const switchBank = (bank) => () => setMode('banks', { [bank]: state.banks[bank] ? 0 : 1 });

/** SC/CH on the SMK-25 goes off -> scale -> chord -> scale and chord -> off. */
function cycleScaleChord() {
  const scale = state.scale.on;
  const chord = state.chord.on;
  const next = !scale && !chord ? [true, false] : scale && !chord ? [false, true] : !scale && chord ? [true, true] : [false, false];
  setMode('scale', { on: next[0] });
  setMode('chord', { on: next[1], mode: 'key', base: state.scale.base, minor: state.scale.type === 'minor' });
}

const ACTIONS = {
  ARP: toggle('arp'),
  REPEAT: toggle('repeat'),
  SCALE: toggle('scale'),
  CHORD: () => setMode('chord', { on: !state.chord.on, mode: 'fixed' }),
  'SC/CH': cycleScaleChord,
  'OCTAVE-': shiftOctave(-1),
  'OCTAVE+': shiftOctave(1),
  'OCT-': shiftOctave(-1),
  'OCT+': shiftOctave(1),
  'KNOB BANK': switchBank('knobs'),
  'FADER BANK': switchBank('faders'),
  'KNOB-B': switchBank('knobs'),
  'PAD-B': switchBank('pads'),
};

/** Click on a drawn button. */
export function pressButton(id) {
  ACTIONS[id]?.();
  events.emit('device:button', { id });
}

/** Should the drawn button be lit? */
export function isButtonOn(id) {
  switch (id) {
    case 'ARP': return state.arp.on;
    case 'REPEAT': return state.repeat.on;
    case 'SCALE': return state.scale.on;
    case 'CHORD': return state.chord.on;
    case 'SC/CH': return state.scale.on || state.chord.on;
    case 'OCTAVE-': case 'OCT-': return state.octave < 0;
    case 'OCTAVE+': case 'OCT+': return state.octave > 0;
    case 'KNOB BANK': case 'KNOB-B': return state.banks.knobs === 1;
    case 'FADER BANK': return state.banks.faders === 1;
    case 'PAD-B': return state.banks.pads === 1;
    default: return false;
  }
}
