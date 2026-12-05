import * as synth from '../audio/synth.js';
import { events } from '../utils/events.js';
import { FIRST_PAD_NOTE, PAD_COUNT, pressNote, pressPad, releaseNote, releasePad } from './note-input.js';
import { getDevice } from '../state/settings.js';
import './faders.js'; // the faders become a mixer, also when no drawing is on screen
import './learn-targets.js'; // every setting can be learned by a knob, fader or pad
import { handleLearnMessage } from './midi-learn.js';

/**
 * Web MIDI: connect to the keyboard and turn its messages into app events.
 * Works in Chrome, Edge and Firefox; Safari has no Web MIDI.
 */

const STATUS = { NOTE_OFF: 0x80, NOTE_ON: 0x90, CONTROL_CHANGE: 0xb0, PITCH_BEND: 0xe0 };
const CONTROLLER = { MODULATION: 1, SUSTAIN: 64 };
// The CC number each real fader sends -> fader 0..7, read from a real SMK-37 Pro (factory preset):
// faders 1-4 (FADER BANK off) send 64-67 and faders 5-8 (FADER BANK on) send 68-71.
// Fader 1 shares CC 64 with the sustain pedal, so on the SMK-37 that number is the fader; the
// SMK-25 has no faders and keeps CC 64 as sustain. A fader set to another CC in MIDI Suite is not seen.
const FIRST_FADER_CC = 64;
const FADER_CONTROLLERS = new Map(Array.from({ length: 8 }, (_, fader) => [FIRST_FADER_CC + fader, fader]));
const DRUM_CHANNEL = 10;
const SYSTEM_MESSAGE_START = 0xf0; // SysEx and the other system messages: shown in the monitor only
// Sent many times a second by some keyboards: never shown.
const NOISY_SYSTEM = [0xf8 /* clock */, 0xfe /* active sensing */];

// No SysEx: a test with SysEx allowed showed the SMK-37 sends nothing when FADER BANK is pressed,
// so the bank is found from the fader CC numbers instead (see input/faders.js).
const requestAccess = () => navigator.requestMIDIAccess();

const midiState = {
  /** 'idle' | 'unsupported' | 'denied' | 'ok' */
  status: 'idle',
  deviceNames: [],
};

export const getMidiState = () => midiState;

// The real OCTAVE-/OCTAVE+ buttons send nothing by themselves: every key just plays 12 notes higher
// or lower. So the octave is read from the notes: a note outside the drawn keys moves the drawing
// by whole octaves, as few as needed, and the drawing shows the notes the real keys play now.
const MAX_OCTAVE_SHIFT = 4;
let octaveShift = 0; // semitones, a multiple of 12
/** How far the real keyboard is shifted from its normal octave, in semitones. */
export const getOctaveShift = () => octaveShift;
function setOctaveShift(next) {
  if (next === octaveShift) return;
  octaveShift = next;
  events.emit('keyboard:octave', { shift: octaveShift });
}
function followOctave(note) {
  const { first, last } = getDevice().keys;
  if (note - octaveShift >= first && note - octaveShift <= last) return;
  let best = null;
  for (let octave = -MAX_OCTAVE_SHIFT; octave <= MAX_OCTAVE_SHIFT; octave++) {
    const shift = octave * 12;
    if (note - shift < first || note - shift > last) continue;
    if (best === null || Math.abs(shift - octaveShift) < Math.abs(best - octaveShift)) best = shift;
  }
  if (best !== null) setOctaveShift(best);
}

let access = null;

// Ports the system creates by itself, with no keyboard behind them: Linux always has "Midi Through Port-0",
// macOS has the IAC Driver and Windows tools like loopMIDI add their own. They never count as a keyboard.
const VIRTUAL_PORT = /midi through|\biac\b|loopmidi|virtual|midi-bridge|rtpmidi/i;
const isKeyboard = (input) => input.state === 'connected' && !VIRTUAL_PORT.test(input.name ?? '');

// What the keyboard is holding down right now, so it can be let go if the cable is pulled.
const heldNotes = new Set();
const heldPads = new Set();

/** The keyboard went away: let go of every key and pad it held and reset sustain, bend and mod. */
function releaseEverything() {
  heldNotes.forEach((midi) => releaseNote(midi));
  heldPads.forEach((index) => releasePad(index));
  heldNotes.clear();
  heldPads.clear();
  synth.setSustain(false);
  synth.setPitchBend(0);
  synth.setModulation(0);
  setOctaveShift(0); // a keyboard plugged in again starts at its normal octave
}

/** Read the list of keyboards again. Runs on connect and every time one is plugged in or pulled out. */
function updateInputs() {
  const before = midiState.deviceNames.length;
  midiState.deviceNames = [];
  access.inputs.forEach((input) => {
    const keyboard = isKeyboard(input);
    input.onmidimessage = keyboard ? handleMessage : null;
    if (keyboard) midiState.deviceNames.push(input.name);
  });
  if (midiState.deviceNames.length < before) releaseEverything();
  midiState.status = 'ok';
  events.emit('midi:status');
}

/** Start using a MIDI access object, and stop listening to the ports of the old one. */
function useAccess(next) {
  if (access && access !== next) {
    access.onstatechange = null;
    access.inputs.forEach((input) => { input.onmidimessage = null; });
  }
  access = next;
  access.onstatechange = updateInputs;
  updateInputs();
}

const keyboardNames = (names) => [...names].sort().join('\n');

// Some browsers on Linux never fire `statechange` when a keyboard is plugged in or pulled out, and
// their old port list never changes. So, while the tab is visible, ask for a fresh list every
// 2 seconds and switch to it when the keyboards are not the same.
const WATCH_MS = 2000;
let watcher = null;
function watchForChanges() {
  if (watcher) return;
  watcher = setInterval(async () => {
    if (document.hidden || !access) return;
    try {
      const fresh = await requestAccess();
      const freshNames = [...fresh.inputs.values()].filter(isKeyboard).map((input) => input.name);
      if (keyboardNames(freshNames) !== keyboardNames(midiState.deviceNames)) useAccess(fresh);
    } catch {
      /* permission taken back: keep what we have */
    }
  }, WATCH_MS);
}

/** Ask the browser for MIDI access and start listening to every connected keyboard. */
export async function connectMidi() {
  if (!navigator.requestMIDIAccess) {
    midiState.status = 'unsupported';
    events.emit('midi:status');
    return;
  }
  try {
    useAccess(await requestAccess());
    watchForChanges();
  } catch {
    midiState.status = 'denied';
    events.emit('midi:status');
  }
}

/** Reconnect silently when the user already granted permission in an earlier visit. */
export async function reconnectMidiIfGranted() {
  try {
    if (!navigator.permissions || !navigator.requestMIDIAccess) return;
    const permission = await navigator.permissions.query({ name: 'midi' });
    if (permission.state === 'granted') connectMidi();
  } catch {
    /* some browsers cannot query the midi permission */
  }
}

// Some systems hand the same message to the app twice (two ports of one keyboard, or a browser
// quirk), so every note played twice. A copy that arrives a few milliseconds later is dropped:
// no finger can repeat a message that fast.
const DUPLICATE_MS = 5;
let lastMessage = { bytes: '', time: -Infinity };
function isDuplicate(data, time) {
  const bytes = data.join(' ');
  const duplicate = bytes === lastMessage.bytes && time - lastMessage.time < DUPLICATE_MS;
  lastMessage = { bytes, time };
  return duplicate;
}

function handleMessage(message) {
  const data = message.data;
  if (!data) return;
  if (data[0] >= SYSTEM_MESSAGE_START) {
    // Nothing plays from these; the monitor shows them so a button that sends SysEx can be found.
    if (!NOISY_SYSTEM.includes(data[0])) events.emit('midi:message', { data: [...data], command: data[0], channel: null });
    return;
  }
  if (isDuplicate(data, performance.now())) return;

  const [statusByte, data1, data2] = data;
  const command = statusByte & 0xf0;
  const channel = (statusByte & 0x0f) + 1;
  events.emit('midi:message', { data: [...data], command, channel });

  const isNoteOn = command === STATUS.NOTE_ON && data2 > 0;
  const isNoteOff = command === STATUS.NOTE_OFF || (command === STATUS.NOTE_ON && data2 === 0);

  // MIDI learn goes first: a pad or a CC bound to a setting changes that setting instead of
  // playing or moving its usual thing. Keys are never learned, so notes always play.
  const padNote = (isNoteOn || isNoteOff) && channel === DRUM_CHANNEL;
  if (padNote && handleLearnMessage({ kind: isNoteOn ? 'note' : 'noteoff', channel, number: data1, value: data2 })) return;
  if (command === STATUS.CONTROL_CHANGE && handleLearnMessage({ kind: 'cc', channel, number: data1, value: data2 })) return;

  if (isNoteOn) {
    if (channel === DRUM_CHANNEL) {
      const index = data1 - FIRST_PAD_NOTE;
      if (index >= 0 && index < PAD_COUNT) { heldPads.add(index); pressPad(index, data2); }
    } else {
      followOctave(data1);
      heldNotes.add(data1);
      pressNote(data1, data2);
    }
  } else if (isNoteOff) {
    const index = data1 - FIRST_PAD_NOTE;
    if (channel !== DRUM_CHANNEL) { heldNotes.delete(data1); releaseNote(data1); }
    else if (index >= 0 && index < PAD_COUNT) { heldPads.delete(index); releasePad(index); }
  } else if (command === STATUS.CONTROL_CHANGE) {
    if (FADER_CONTROLLERS.has(data1) && getDevice().faders) {
      // input/faders.js turns this into sound, and the drawing moves the cap.
      events.emit('control:change', { group: 'faders', index: FADER_CONTROLLERS.get(data1), value: data2 / 127 });
    } else if (data1 === CONTROLLER.SUSTAIN) synth.setSustain(data2 >= 64);
    else if (data1 === CONTROLLER.MODULATION) {
      synth.setModulation(data2 / 127);
      events.emit('wheel:move', { which: 'mod' });
    }
  } else if (command === STATUS.PITCH_BEND) {
    const value = ((data2 << 7) | data1) - 8192; // -8192..8191
    synth.setPitchBend((value / 8192) * 2);
    events.emit('wheel:move', { which: 'pitch' });
  }
}
