import { computerKeyFor } from '../../input/computer-keyboard.js';
import { FADERS, getFaderValue } from '../../input/faders.js';
import { getOctaveShift } from '../../input/midi-input.js';
import { pressNote, pressPad, releaseNote, releasePad } from '../../input/note-input.js';
import * as synth from '../../audio/synth.js';
import { UI } from '../../content/index.js';
import { isBlackKey, midiNoteName, pitchClassName, pitchClassOf } from '../../theory/notes.js';
import { h, setCssVars } from '../../utils/dom.js';
import { events } from '../../utils/events.js';
import { createScope } from '../../utils/scope.js';
import { attachDrag } from './drag.js';
import { layoutKeys } from './geometry.js';
import { isButtonOn, pressButton } from '../../modes/buttons.js';
import { state as modes } from '../../modes/performance.js';
import { getDevice } from '../../state/settings.js';

/**
 * The SMK-37 or the SMK-25 drawn in HTML (the player picks in the header; see `state/settings.js`). Keys and pads play sound; wheels, knobs and faders
 * can be dragged. Lessons use it to light up a part of the keyboard. When the model changes,
 * the drawing is rebuilt and every highlight is put back.
 *
 * Groups (used by `setFocus`): 'wheels' | 'screen' | 'knobs' | 'pads' | 'faders' | 'buttons' | 'keys'.
 * Key states (used by `markKeys`): 'target' (green), 'hint' (pale pink), 'root' (yellow), 'ok', 'wrong'.
 */

const MIN_SCALE = 0.55;
const SCREEN_FLASH_MS = 1800;

const px = (value) => `${value}px`;

function place(element, { left, top, width, height }) {
  Object.assign(element.style, { left: px(left), top: px(top) });
  if (width) element.style.width = px(width);
  if (height) element.style.height = px(height);
  return element;
}

const groupLabel = (group, left, top) =>
  h('span', { class: 'smk37__label', style: `left:${left}px;top:${top}px` }, UI.instrument.groups[group]);

const ALL_STATES = ['target', 'hint', 'root', 'ok', 'wrong'];

/** Screen text for the active modes, like the keyboard's own screen; null keeps the default text. */
function screenLines(device) {
  const parts = [];
  if (modes.arp.on) parts.push(`ARP ${modes.arp.mode} ${modes.arp.rate}`);
  if (modes.repeat.on) parts.push(`Repeat ${modes.repeat.rate}`);
  if (modes.scale.on) parts.push(`Scale ${modes.scale.type}`);
  if (modes.chord.on) parts.push(`Chord ${modes.chord.mode === 'key' ? (modes.chord.minor ? 'minor' : 'major') : modes.chord.quality}`);
  const octave = modes.octave + getOctaveShift() / 12; // the site's OCTAVE buttons plus the real keyboard's
  if (octave) parts.push(`Octave ${octave > 0 ? '+' : ''}${octave}`);
  if (modes.transpose) parts.push(`Trans ${modes.transpose > 0 ? '+' : ''}${modes.transpose}`);
  if (!parts.length) return null;
  if (device.screen.lines.length === 1) return [parts.length > 1 ? `${parts.length} on` : parts[0].split(' ')[0]];
  return [parts[0].split(' ')[0], ...parts.slice(0, 4)];
}

/**
 * The pad number (0 = note 36) at a spot of the drawing. The real pads come in blocks of 4 columns,
 * counted like an MPC: the bottom row of a block plays its first 4 notes and the row above the next 4.
 * On the SMK-37: top row 40-43 and 48-51, bottom row 36-39 and 44-47.
 */
const PAD_BLOCK_COLUMNS = 4;
function padIndexAt(row, column, rows) {
  const block = Math.floor(column / PAD_BLOCK_COLUMNS);
  const rowFromBottom = rows - 1 - row;
  return block * PAD_BLOCK_COLUMNS * rows + rowFromBottom * PAD_BLOCK_COLUMNS + (column % PAD_BLOCK_COLUMNS);
}

/**
 * options.device: draw this model and ignore the header choice; options.minScale: smallest zoom;
 * options.maxScale: largest zoom (1 = the drawing's own size; the playground lets it grow).
 */
export function createInstrument(container, { device: fixedDevice = null, minScale = MIN_SCALE, maxScale = 1, fitHeight = false } = {}) {
  const lifetime = createScope(); // lives as long as the instrument
  let buildScope = null; // lives as long as the current model's drawing
  let device = fixedDevice ?? getDevice();
  const keyElements = new Map();
  const padElements = [];
  let keyLabelMode = 'names';

  // What the lessons asked for, so a model change can put it back.
  const marks = { keys: new Map(), pitchClasses: null, fingers: null, pads: [], focus: '' };

  const body = h('div', { class: 'smk37__body' });
  const scaler = h('div', { class: 'smk37__scaler' }, body);
  const element = h('div', { class: 'smk37', 'data-focus': '' }, scaler);
  container.replaceChildren(element);


  // ----- key labels
  function keyLabel(midi) {
    const isBlack = isBlackKey(midi);
    const isC = pitchClassOf(midi) === 0;
    if (keyLabelMode === 'names') return isBlack ? '' : midiNoteName(midi, { octave: isC });
    if (keyLabelMode === 'all') return isBlack ? pitchClassName(midi).replace('♯', '\n♯') : midiNoteName(midi, { octave: isC });
    if (keyLabelMode === 'c') return isC ? midiNoteName(midi) : '';
    if (keyLabelMode === 'computer') return computerKeyFor(midi);
    return '';
  }
  function refreshKeyLabels() {
    keyElements.forEach((keyElement, midi) => {
      keyElement.querySelector('.smk37__key-label').textContent = keyLabel(midi);
      keyElement.classList.toggle('is-middle-c', midi === 60);
    });
  }
  lifetime.on('settings:change', refreshKeyLabels);
  lifetime.on('computer-keyboard:octave', refreshKeyLabels);

  // ----- keep the drawing sized to its container
  function fitToContainer() {
    const available = container.clientWidth || device.width;
    // `fitHeight`: the container has a fixed height and the drawing must fit inside it too.
    const availableHeight = fitHeight && container.clientHeight ? container.clientHeight : Infinity;
    const scale = Math.max(minScale, Math.min(maxScale, available / device.width, availableHeight / device.height));
    setCssVars(scaler, { '--scale': scale, '--device-width': px(device.width), '--device-height': px(device.height) });
    scaler.style.width = px(device.width * scale);
    scaler.style.height = px(device.height * scale);
  }
  if (typeof ResizeObserver !== 'undefined') {
    const observer = new ResizeObserver(fitToContainer);
    observer.observe(container);
    lifetime.add(() => observer.disconnect());
  }

  function build() {
    buildScope?.dispose();
    const scope = createScope();
    buildScope = scope;
    body.replaceChildren();
    keyElements.clear();
    padElements.length = 0;
    fitToContainer();

    // ----- wheels (the pitch wheel springs back, the modulation wheel stays where it is)
    body.append(groupLabel('wheels', 24, device.labelTops.wheels));
    device.wheels.forEach((wheel, index) => {
      const notch = h('i', { class: 'smk37__notch' });
      const control = place(h('div', { class: 'smk37__wheel', 'data-group': 'wheels', 'data-wheel': wheel.id }, notch), wheel);
      body.append(control);
      const isPitch = wheel.id === 'pitch';
      let value = 0;
      const show = (next) => {
        value = next;
        notch.style.top = `${50 - (isPitch ? next : next * 2 - 1) * 40}%`;
      };
      show(0);
      // Follow the sound, so the wheel also moves when the real keyboard or a demo moves it.
      if (isPitch) scope.on('bend', (semitones) => { if (!control.classList.contains('is-springing')) show(semitones / 2); });
      else scope.on('modulation', (amount) => show(amount));
      attachDrag(control, scope, {
        pixelsForFullRange: isPitch ? 45 : 90,
        range: isPitch ? [-1, 1] : [0, 1],
        value: () => value,
        onChange(next) {
          show(next);
          if (isPitch) synth.setPitchBend(next * 2);
          else synth.setModulation(next);
          events.emit('control:change', { group: 'wheels', index, value: next });
          events.emit('wheel:move', { which: isPitch ? 'pitch' : 'mod' });
        },
        onRelease() {
          if (!isPitch) return;
          control.classList.add('is-springing');
          show(0);
          synth.setPitchBend(0);
          scope.timeout(() => control.classList.remove('is-springing'), 200);
        },
      });
    });
    body.append(h('span', { class: 'smk37__logo', style: `left:${device.logo.left}px;top:${device.logo.top}px` }, 'M-VAVE'));

    // ----- screen and its buttons (decoration)
    body.append(groupLabel('screen', device.screen.left, device.labelTops.screen));
    body.append(place(
      h('div', { class: 'smk37__screen', 'data-group': 'screen' }, device.screen.lines.map((line, i) => h('div', { class: i ? '' : 'is-title' }, line))),
      device.screen,
    ));
    device.screenButtons.tops.forEach((top, row) => {
      const labels = device.screenButtons.labels?.[row] ?? ['', ''];
      body.append(place(
        h('div', { class: 'smk37__screen-buttons', 'data-group': 'buttons' }, labels.map((label) =>
          h('span', { class: 'smk37__fn', 'data-button': label || null, title: label || null }, label))),
        { left: device.screenButtons.left, top, width: device.screenButtons.width, height: device.screenButtons.height },
      ));
    });

    // ----- knobs
    const knobs = device.knobs;
    body.append(groupLabel('knobs', knobs.firstCenterX - knobs.size / 2, device.labelTops.knobs));
    for (let index = 0; index < knobs.count; index++) {
      const knobRow = Math.floor(index / knobs.columns);
      const knobColumn = index % knobs.columns;
      const knob = place(h('div', { class: 'smk37__knob', 'data-group': 'knobs', 'data-index': index }, h('i')), {
        left: knobs.firstCenterX + knobColumn * knobs.spacing - knobs.size / 2, top: knobs.top + knobRow * knobs.rowSpacing, width: knobs.size, height: knobs.size,
      });
      let value = 0.5;
      const show = (next) => {
        value = next;
        knob.style.setProperty('--turn', `${-135 + next * 270}deg`);
      };
      show(0.5);
      body.append(knob);
      attachDrag(knob, scope, {
        pixelsForFullRange: 120,
        range: [0, 1],
        value: () => value,
        onChange(next) {
          show(next);
          events.emit('control:change', { group: 'knobs', index: index + modes.banks.knobs * knobs.count, value: next });
        },
      });
    }

    // ----- pads and transport symbols
    const { pads, transport } = device;
    body.append(groupLabel('pads', pads.left, device.labelTops.pads));
    for (let row = 0; row < pads.rows; row++) {
      for (let column = 0; column < pads.columns; column++) {
        const index = padIndexAt(row, column, pads.rows);
        const pad = place(h('div', { class: `smk37__pad smk37__pad--row${row}`, 'data-group': 'pads', 'data-index': index }), {
          left: pads.left + column * pads.stepX, top: pads.top + row * pads.stepY, width: pads.width, height: pads.height,
        });
        scope.listen(pad, 'pointerdown', (event) => {
          event.preventDefault();
          pad.setPointerCapture?.(event.pointerId);
          pressPad(index + modes.banks.pads * pads.rows * pads.columns, 100);
        });
        const release = () => releasePad(index + modes.banks.pads * pads.rows * pads.columns);
        scope.listen(pad, 'pointerup', release);
        scope.listen(pad, 'pointercancel', release);
        padElements[index] = pad;
        body.append(pad);
      }
    }
    transport.symbols.forEach((symbol, column) => {
      body.append(place(h('span', { class: 'smk37__transport', 'data-group': 'pads' }, symbol), {
        left: pads.left + column * pads.stepX, top: transport.top, width: pads.width,
      }));
    });
    scope.on('pad:lit', ({ index }) => {
      const pad = padElements[index % padElements.length];
      if (!pad) return;
      pad.classList.add('is-down');
      scope.timeout(() => pad.classList.remove('is-down'), 160);
    });

    // ----- faders and the extra buttons
    const faders = device.faders;
    if (faders) body.append(groupLabel('faders', faders.firstCenterX - faders.capWidth / 2, device.labelTops.faders));
    for (let index = 0; index < (faders?.count ?? 0); index++) {
      const centerX = faders.firstCenterX + index * faders.spacing;
      body.append(place(h('div', { class: 'smk37__slot', 'data-group': 'faders' }), {
        left: centerX - 2, top: faders.slotTop, width: 4, height: faders.slotHeight,
      }));
      const travel = faders.slotHeight - faders.capHeight;
      const cap = place(h('div', { class: 'smk37__cap', 'data-group': 'faders', 'data-index': index }), {
        left: centerX - faders.capWidth / 2, top: faders.slotTop, width: faders.capWidth, height: faders.capHeight,
      });
      // The cap shows the mixer (see input/faders.js), so it follows the real fader and FADER BANK.
      const faderIndex = () => index + modes.banks.faders * faders.count;
      let value = 0;
      const show = (next) => {
        value = next;
        cap.style.top = px(faders.slotTop + (1 - next) * travel);
      };
      const showMixer = () => {
        show(getFaderValue(faderIndex()));
        const fader = FADERS[faderIndex() % FADERS.length];
        cap.title = `${faderIndex() + 1}: ${UI.instrument.faderNames[fader.mix ?? fader.fx]}`;
      };
      showMixer();
      scope.on('sound:change', showMixer);
      scope.on('performance:change', showMixer);
      body.append(cap);
      attachDrag(cap, scope, {
        pixelsForFullRange: travel,
        range: [0, 1],
        value: () => value,
        onChange(next) {
          show(next);
          events.emit('control:change', { group: 'faders', index: faderIndex(), value: next });
        },
      });
    }
    const { buttons } = device;
    for (let row = 0; row < buttons.rows; row++) {
      for (let column = 0; column < buttons.columns; column++) {
        const label = buttons.labels?.[row * buttons.columns + column];
        if (label === null) continue;
        body.append(place(h('div', { class: 'smk37__button smk37__fn', 'data-group': 'buttons', 'data-button': label ?? null, title: label ?? null }, label ?? ''), {
          left: buttons.left + column * buttons.stepX, top: buttons.top + row * buttons.stepY, width: buttons.width, height: buttons.height,
        }));
      }
    }

    // ----- function buttons: click to use them, lit while their function is on
    const functionButtons = [...body.querySelectorAll('[data-button]')];
    functionButtons.forEach((button) => {
      scope.listen(button, 'pointerdown', (event) => {
        event.preventDefault();
        pressButton(button.dataset.button);
      });
    });
    const screen = body.querySelector('.smk37__screen');
    const writeScreen = (lines) => screen.replaceChildren(...lines.map((line, i) => h('div', { class: i ? '' : 'is-title' }, line)));
    let flashTimer = null;
    const showModes = () => {
      functionButtons.forEach((button) => button.classList.toggle('is-on', isButtonOn(button.dataset.button)));
      if (!flashTimer) writeScreen(screenLines(device) ?? device.screen.lines);
    };
    // Like the real screen: a bank switch or a moving fader shows for a moment, then the modes come back.
    const flashScreen = (lines) => {
      clearTimeout(flashTimer);
      writeScreen(device.screen.lines.length === 1 ? [lines[lines.length - 1]] : lines);
      flashTimer = setTimeout(() => { flashTimer = null; showModes(); }, SCREEN_FLASH_MS);
    };
    scope.on('performance:change', ({ group } = {}) => {
      if (group !== 'banks') return;
      const { knobs, faders: faderBank, pads: padBank } = modes.banks;
      const lines = ['Banks', `Knobs ${knobs ? '9-16' : '1-8'}`];
      if (device.faders) lines.push(`Faders ${faderBank ? '5-8' : '1-4'}`);
      lines.push(`Pads ${padBank ? '17-32' : '1-16'}`);
      flashScreen(lines);
    });
    scope.on('control:change', ({ group, index, value }) => {
      if (group !== 'faders' || !device.faders) return;
      const fader = FADERS[index % FADERS.length];
      flashScreen([`Fader ${(index % FADERS.length) + 1}`, fader.screen, `Value ${Math.round(value * 127)}`]);
    });
    scope.add(() => clearTimeout(flashTimer));
    showModes();
    scope.on('performance:change', showModes);

    // ----- the keys
    const { keybed: keybedSpec } = device;
    body.append(groupLabel('keys', keybedSpec.left, device.labelTops.keys));
    const keybed = h('div', { class: 'smk37__keybed', 'data-group': 'keys' });
    keybed.style.top = px(keybedSpec.top);
    for (const key of layoutKeys(device)) {
      // `data-base` is the note of the key at the normal octave; `data-midi` is what it plays now.
      const midi = key.midi + getOctaveShift();
      const keyElement = h('div', { class: `smk37__key ${key.black ? 'is-black' : 'is-white'}`, 'data-midi': midi, 'data-base': key.midi },
        h('span', { class: 'smk37__key-label' }), h('i', { class: 'smk37__badge' }));
      keyElement.style.left = px(key.left);
      keyElement.style.width = px(key.width);
      keyElement.style.height = px(key.height);
      keyElements.set(midi, keyElement);
      keybed.append(keyElement);
    }
    body.append(keybed);

    // Pointer playing: pressing lower on a key plays louder; sliding across keys plays a glissando.
    const pointerNotes = new Map(); // pointerId -> midi
    const pressWithPointer = (pointerId, midi, event) => {
      if (pointerNotes.get(pointerId) === midi) return;
      releaseWithPointer(pointerId);
      pointerNotes.set(pointerId, midi);
      const rect = keyElements.get(midi).getBoundingClientRect();
      const depth = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
      pressNote(midi, Math.round(50 + 70 * depth), 'screen');
    };
    const releaseWithPointer = (pointerId) => {
      if (!pointerNotes.has(pointerId)) return;
      releaseNote(pointerNotes.get(pointerId));
      pointerNotes.delete(pointerId);
    };
    scope.listen(keybed, 'pointerdown', (event) => {
      const key = event.target.closest('.smk37__key');
      if (!key) return;
      event.preventDefault();
      pressWithPointer(event.pointerId, Number(key.dataset.midi), event);
    });
    scope.listen(keybed, 'pointerover', (event) => {
      const key = event.target.closest('.smk37__key');
      if (key && pointerNotes.has(event.pointerId)) pressWithPointer(event.pointerId, Number(key.dataset.midi), event);
    });
    scope.listen(window, 'pointerup', (event) => releaseWithPointer(event.pointerId));
    scope.listen(window, 'pointercancel', (event) => releaseWithPointer(event.pointerId));
    scope.add(() => pointerNotes.forEach((midi) => releaseNote(midi)));

    scope.on('note:lit', ({ midi, on }) => keyElements.get(midi)?.classList.toggle('is-down', on));

    // The real keyboard changed octave: the same keys now play other notes, so give them the new
    // notes, names and marks (a lesson's target note moves to the key that plays it now).
    scope.on('keyboard:octave', () => {
      keyElements.clear();
      keybed.querySelectorAll('.smk37__key').forEach((keyElement) => {
        const midi = Number(keyElement.dataset.base) + getOctaveShift();
        keyElement.dataset.midi = midi;
        keyElement.classList.remove('is-down');
        keyElements.set(midi, keyElement);
      });
      putBackMarks();
      showModes();
    });

    putBackMarks();
    element.dataset.focus = marks.focus;
  }

  // ----- put back what the lessons asked for (after a rebuild or an octave change)
  function putBackMarks() {
    api.refreshKeyLabels();
    marks.keys.forEach((midis, state) => api.markKeys(midis, state));
    if (marks.pitchClasses) api.markPitchClasses(marks.pitchClasses.pitchClasses, marks.pitchClasses.root);
    api.setFingerBadges(marks.fingers);
    api.markPads(marks.pads);
  }
  // ----- public API
  const stateClass = (state) => `is-${state}`;

  const api = {
    element,
    hasKey: (midi) => keyElements.has(midi),

    /** Dim every group except `group` ('keys', 'pads'...); pass null to show everything. */
    setFocus(group) {
      marks.focus = group || '';
      element.dataset.focus = marks.focus;
    },

    /** 'names' | 'all' | 'c' | 'computer' | 'none' */
    setKeyLabels(mode) {
      keyLabelMode = mode;
      refreshKeyLabels();
    },

    /** Give the listed keys a state, replacing that state on every other key. */
    markKeys(midis, state = 'target') {
      marks.keys.set(state, midis);
      keyElements.forEach((keyElement) => keyElement.classList.remove(stateClass(state)));
      midis.forEach((midi) => keyElements.get(midi)?.classList.add(stateClass(state)));
    },

    /** Mark every key whose pitch class is in `pitchClasses` (all octaves); `rootPitchClass` gets the 'root' state. */
    markPitchClasses(pitchClasses, rootPitchClass = null) {
      marks.pitchClasses = { pitchClasses, root: rootPitchClass };
      keyElements.forEach((keyElement, midi) => {
        const pitchClass = pitchClassOf(midi);
        keyElement.classList.toggle('is-hint', pitchClasses.includes(pitchClass) && pitchClass !== rootPitchClass);
        keyElement.classList.toggle('is-root', pitchClass === rootPitchClass);
      });
    },

    clearKeyMarks() {
      marks.keys.clear();
      marks.pitchClasses = null;
      keyElements.forEach((keyElement) => keyElement.classList.remove(...ALL_STATES.map(stateClass)));
    },

    /** Show finger numbers on keys: { midi: finger } (or null to remove them). */
    setFingerBadges(fingers) {
      marks.fingers = fingers ?? null;
      keyElements.forEach((keyElement, midi) => {
        const finger = fingers?.[midi];
        keyElement.querySelector('.smk37__badge').textContent = finger ?? '';
        keyElement.classList.toggle('has-badge', finger != null);
      });
    },

    /** Briefly show a state on a key (for example 'wrong'). */
    flashKey(midi, state, milliseconds = 450) {
      const keyElement = keyElements.get(midi);
      if (!keyElement) return;
      keyElement.classList.add(stateClass(state));
      lifetime.timeout(() => keyElement.classList.remove(stateClass(state)), milliseconds);
    },

    /** Mark pads (0..15) as the thing to press. */
    markPads(indexes) {
      marks.pads = indexes;
      padElements.forEach((pad, index) => pad.classList.toggle('is-target', indexes.includes(index)));
    },

    /** Remove every highlight (keys, pads, focus, badges). */
    reset() {
      this.clearKeyMarks();
      this.markPads([]);
      this.setFocus(null);
      this.setFingerBadges(null);
    },

    refreshKeyLabels,

    destroy() {
      buildScope?.dispose();
      lifetime.dispose();
    },
  };

  if (!fixedDevice) {
    lifetime.on('device:change', () => {
      device = getDevice();
      build();
    });
  }
  build();
  return api;
}
