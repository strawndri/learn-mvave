import { MODE_PANELS as T } from '../content/index.js';
import {
  ARP_MODES, CHORD_QUALITIES, CHORD_TYPES, RATES, SCALE_TYPES, notesFor, resetModes, setMode, state,
} from '../modes/performance.js';
import { addTap } from '../modes/tap-tempo.js';
import { getDevice } from '../state/settings.js';
import { pitchClassName, midiNoteName } from '../theory/notes.js';
import { button, optionSelect } from '../ui/components.js';
import { h } from '../utils/dom.js';

/**
 * Panels for the keyboard functions copied in modes/performance.js.
 * Every panel shows only what the chosen keyboard has, and stays in sync with the drawn buttons
 * through 'performance:change'.
 */

// ---------------------------------------------------------------- building blocks

// The playground's dock shows the panels "compact": only the controls, no explanations.
// Set while a panel is built (building is synchronous), read by `control` and `note`.
let compactBuild = false;

/**
 * One control with its label, one line of explanation and the control itself. A control made with
 * a `learn` id (see input/learn-targets.js) passes it to the row, so the whole row can be learned.
 */
function control(label, help, input) {
  const learn = input?.dataset?.learn;
  if (learn) delete input.dataset.learn;
  return h('div', { class: 'mp-control', 'data-learn': learn },
    h('div', { class: 'mp-control__head' }, h('span', { class: 'mp-control__label' }, label), input),
    help && !compactBuild && h('p', { class: 'muted mp-control__help' }, help));
}

/** An on/off button. `sync()` lights it from the state. */
function toggleButton(label, read, write, syncs, learn) {
  const el = button(label, { onClick: () => write(!read()), 'data-learn': learn });
  syncs.push(() => {
    el.classList.toggle('is-active', !!read());
    el.setAttribute('aria-pressed', String(!!read()));
  });
  return el;
}

function selectControl({ label, options, read, write, learn }, syncs) {
  const el = optionSelect({ label, options, value: String(read()), onChange: write });
  if (learn) el.dataset.learn = learn;
  syncs.push(() => { el.value = String(read()); });
  return el;
}

function rangeControl({ label, min, max, read, write, format = String, learn }, syncs) {
  const value = h('output', { class: 'mp-range__value' });
  const input = h('input', {
    type: 'range', min, max, step: 1, 'aria-label': label,
    oninput: (event) => write(Number(event.target.value)),
  });
  syncs.push(() => { input.value = read(); value.textContent = format(read()); });
  return h('span', { class: 'mp-range', 'data-learn': learn }, input, value);
}

const note = (text) => (compactBuild ? null : h('p', { class: 'muted mp-device' }, text));

/**
 * Shared frame: `build(deviceId, syncs)` returns the rows to draw. The panel is redrawn when the
 * keyboard changes and every sync function runs when 'performance:change' fires.
 */
function mountPanel(container, scope, className, build, only, compact = false) {
  const root = h('div', { class: `widget mp ${className}${compact ? ' mp--compact' : ''}` });
  container.append(root);
  let syncs = [];
  const sync = () => syncs.forEach((fn) => fn());

  function draw() {
    syncs = [];
    // `build` returns the panel as named sections, in order. A lesson step passes `only` to show
    // just the sections it talks about; the playground shows them all.
    compactBuild = compact;
    let sections;
    try {
      sections = build(getDevice().id, syncs);
    } finally {
      compactBuild = false;
    }
    // Compact: no title block, no reference text, and no loose paragraphs or lists between controls.
    const names = (only?.length ? only : Object.keys(sections)).filter((name) => !compact || !COMPACT_SKIP.includes(name));
    const nodes = names.flatMap((name) => sections[name] ?? []).filter(Boolean);
    root.replaceChildren(...(compact ? nodes.filter((node) => !['P', 'UL', 'DL'].includes(node.tagName)) : nodes));
    sync();
  }

  scope.on('performance:change', sync);
  scope.on('device:change', draw);
  draw();
}

const COMPACT_SKIP = ['head', 'info'];

const modeOptions = () => ARP_MODES.map((id) => [id, T.arp.modes[id][0]]);
const pitchOptions = () => Array.from({ length: 12 }, (_, pc) => [String(pc), pitchClassName(pc)]);

/** The controls that the arpeggiator and note repeat share (gate, swing, tempo, rate, latch). */
function timingControls(group, text, syncs, tempoExtra) {
  const set = (values) => setMode(group, values);
  return {
    speed: [
      control(text.gate, text.gateHelp, rangeControl({ learn: `${group}-gate`, label: text.gate, min: 5, max: 100, read: () => state[group].gate, write: (gate) => set({ gate }) }, syncs)),
      control(text.swing, text.swingHelp, rangeControl({ learn: `${group}-swing`, label: text.swing, min: 50, max: 75, read: () => state[group].swing, write: (swing) => set({ swing }) }, syncs)),
      control(text.tempo, text.tempoHelp, h('span', { class: 'mp-inline' },
      rangeControl({ learn: `${group}-tempo`, label: text.tempo, min: 30, max: 300, read: () => state[group].tempo, write: (tempo) => set({ tempo }), format: (v) => `${v} bpm` }, syncs),
      tempoExtra)),
      control(text.rate, text.rateHelp, selectControl({ learn: `${group}-rate`, label: text.rate, options: RATES.map((r) => [r, r]), read: () => state[group].rate, write: (rate) => set({ rate }) }, syncs)),
    ],
    latch: [control(text.latch, text.latchHelp, toggleButton(text.latch, () => state[group].latch, (latch) => set({ latch }), syncs, `${group}-latch`))],
  };
}

// ---------------------------------------------------------------- arpeggiator

export function mountArpPanel(container, { scope, props = {} }) {
  mountPanel(container, scope, 'mp-arp', (device, syncs) => {
    const text = T.arp;
    const modeHelp = h('p', { class: 'mp-mode-help' });
    syncs.push(() => { modeHelp.textContent = text.modes[state.arp.mode][1]; });

    let taps = [];
    const tapButton = device === 'smk25'
      ? button(text.tap, {
        title: text.tapHelp,
        onClick: () => {
          const result = addTap(taps, performance.now());
          taps = result.taps;
          if (result.bpm) setMode('arp', { tempo: result.bpm });
        },
      })
      : null;

    const timing = timingControls('arp', text, syncs, tapButton);
    if (tapButton) timing.speed.push(h('p', { class: 'muted mp-control__help' }, text.tapHelp), note(text.sync));
    return {
      head: [h('h3', null, text.title), h('p', null, text.intro), h('p', { class: 'mp-hint' }, text.hint), note(text.device[device])],
      on: [control(text.onLabel, text.onHelp, toggleButton(text.onLabel, () => state.arp.on, (on) => setMode('arp', { on }), syncs, 'arp'))],
      mode: [
        control(text.mode, text.modeHelp, selectControl({ learn: 'arp-mode', label: text.mode, options: modeOptions(), read: () => state.arp.mode, write: (mode) => setMode('arp', { mode }) }, syncs)),
        modeHelp,
        control(text.octave, text.octaveHelp, rangeControl({
          learn: 'arp-octaves', label: text.octave, min: 0, max: 3,
          read: () => state.arp.octaves - 1,
          write: (value) => setMode('arp', { octaves: value + 1 }),
          format: text.octaveValue,
        }, syncs)),
      ],
      ...timing,
    };
  }, props.only, props.compact);
}

// ---------------------------------------------------------------- note repeat

export function mountRepeatPanel(container, { scope, props = {} }) {
  mountPanel(container, scope, 'mp-repeat', (device, syncs) => {
    const text = T.repeat;
    if (device !== 'smk37') {
      const missing = [h('h3', null, text.title), h('p', { class: 'muted' }, text.noRepeat)];
      return { head: missing, on: missing };
    }
    return {
      head: [h('h3', null, text.title), h('p', null, text.intro), h('p', { class: 'mp-hint' }, text.hint), note(text.device)],
      on: [control(text.onLabel, text.onHelp, toggleButton(text.onLabel, () => state.repeat.on, (on) => setMode('repeat', { on }), syncs, 'repeat'))],
      ...timingControls('repeat', text, syncs, null),
    };
  }, props.only, props.compact);
}

// ---------------------------------------------------------------- scale and chord

/** The chord that the last pressed key produced, worked out the same way the synth does it. */
function lastChordRow(scope, syncs) {
  const text = T.scaleChord;
  const out = h('p', { class: 'mp-last' });
  let lastKey = null;
  const show = () => {
    if (!state.chord.on) out.textContent = text.lastOff;
    else if (lastKey === null) out.textContent = text.lastEmpty;
    else {
      const names = notesFor(lastKey).map((midi) => midiNoteName(midi)).join(', ');
      out.textContent = text.lastText(midiNoteName(lastKey), names) + (state.chord.type === 'random' ? ` ${text.lastRandom}` : '');
    }
  };
  scope.on('note:on', ({ midi }) => {
    lastKey = midi;
    // Worked out again from the same settings; with the Random type it can differ from what was heard.
    show();
  });
  syncs.push(show);
  return [control(text.last, '', out)];
}

export function mountScaleChordPanel(container, { scope, props = {} }) {
  mountPanel(container, scope, 'mp-scale-chord', (device, syncs) => {
    const text = T.scaleChord;
    const head = [h('h3', null, text.title), h('p', { class: 'mp-hint' }, text.hint)];
    let scale;
    let chord;

    if (device === 'smk37') {
      const t = text.smk37;
      scale = [
        h('h4', null, t.scaleTitle), h('p', null, text.scaleIntro), note(t.scaleDevice),
        control(t.scaleOn, t.scaleOnHelp, toggleButton(t.scaleOn, () => state.scale.on, (on) => setMode('scale', { on }), syncs, 'scale')),
        control(text.base, t.baseHelp, selectControl({ learn: 'scale-base', label: text.base, options: pitchOptions(), read: () => state.scale.base, write: (v) => setMode('scale', { base: Number(v) }) }, syncs)),
        control(t.scaleType, t.scaleTypeHelp, selectControl({
          learn: 'scale-type', label: t.scaleType,
          options: Object.keys(SCALE_TYPES).map((id) => [id, text.scaleTypes[id]]),
          read: () => state.scale.type,
          write: (type) => setMode('scale', { type }),
        }, syncs)),
        note(t.worldNote),
      ];
      chord = [
        h('h4', null, t.chordTitle), h('p', null, text.chordIntro), note(t.chordDevice),
        control(t.chordOn, t.chordOnHelp, toggleButton(t.chordOn, () => state.chord.on, (on) => setMode('chord', { on, mode: 'fixed' }), syncs, 'chord')),
        control(t.quality, t.qualityHelp, selectControl({
          learn: 'chord-quality', label: t.quality,
          options: Object.keys(CHORD_QUALITIES).map((id) => [id, text.quality[id]]),
          read: () => state.chord.quality,
          write: (quality) => setMode('chord', { quality, mode: 'fixed' }),
        }, syncs)),
        control(t.type, t.typeHelp, selectControl({
          learn: 'chord-type', label: t.type,
          options: CHORD_TYPES.filter((id) => id !== 'random').map((id) => [id, text.chordTypes[id]]),
          read: () => (state.chord.type === 'random' ? 'triad' : state.chord.type),
          write: (type) => setMode('chord', { type, mode: 'fixed' }),
        }, syncs)),
      ];
    } else {
      const t = text.smk25;
      const smartTypes = ['triad', '7th', '9th', 'random'];
      const minorOptions = [['major', text.major], ['minor', text.minor]];
      scale = [
        h('h4', null, t.scaleTitle), h('p', null, text.scaleIntro), note(t.scaleDevice),
        control(t.scaleOn, t.scaleOnHelp, toggleButton(t.scaleOn, () => state.scale.on, (on) => setMode('scale', { on }), syncs, 'scale')),
        control(text.base, t.baseHelp, selectControl({ learn: 'scale-base', label: text.base, options: pitchOptions(), read: () => state.scale.base, write: (v) => setMode('scale', { base: Number(v) }) }, syncs)),
        control(t.minor, t.minorHelp, selectControl({
          learn: 'scale-type', label: t.minor,
          options: minorOptions,
          read: () => (state.scale.type === 'minor' ? 'minor' : 'major'),
          write: (type) => setMode('scale', { type }),
        }, syncs)),
      ];
      chord = [
        h('h4', null, t.chordTitle), h('p', null, text.chordIntro), note(t.chordDevice),
        control(t.chordOn, t.chordOnHelp, toggleButton(t.chordOn, () => state.chord.on, (on) => setMode('chord', {
          on, mode: 'key', type: smartTypes.includes(state.chord.type) ? state.chord.type : 'triad',
        }), syncs, 'chord')),
        control(t.type, t.typeHelp, selectControl({
          learn: 'chord-type', label: t.type,
          options: smartTypes.map((id) => [id, text.chordTypes[id]]),
          read: () => (smartTypes.includes(state.chord.type) ? state.chord.type : 'triad'),
          write: (type) => setMode('chord', { type, mode: 'key' }),
        }, syncs)),
        control(text.base, t.baseHelp, selectControl({ learn: 'chord-base', label: text.base, options: pitchOptions(), read: () => state.chord.base, write: (v) => setMode('chord', { base: Number(v), mode: 'key' }) }, syncs)),
        control(t.minor, t.minorHelp, selectControl({
          learn: 'chord-minor', label: t.minor,
          options: minorOptions,
          read: () => (state.chord.minor ? 'minor' : 'major'),
          write: (value) => setMode('chord', { minor: value === 'minor', mode: 'key' }),
        }, syncs)),
      ];
    }
    return { head, scale, chord, last: lastChordRow(scope, syncs) };
  }, props.only, props.compact);
}

// ---------------------------------------------------------------- keyboard settings

export function mountKeyboardSettings(container, { scope, props = {} }) {
  mountPanel(container, scope, 'mp-settings', (device, syncs) => {
    const text = T.settings;
    const curveOptions = [1, 2, 3, 4].map((n) => [String(n), String(n)]);
    const curve = (label, key) => control(label, '', selectControl({
      learn: `velocity-${key}`, label, options: curveOptions, read: () => state.velocity[key], write: (v) => setMode('velocity', { [key]: Number(v) }),
    }, syncs));
    const bankState = (bank) => state.banks[bank] === 1;

    const bankRows = text.bankList[device].map(([bank, name, help]) => control(
      name, help,
      // The fader bank follows the real faders by itself, so only the knob and pad banks are learned.
      toggleButton(name, () => bankState(bank), (on) => setMode('banks', { [bank]: on ? 1 : 0 }), syncs, bank === 'faders' ? undefined : `bank-${bank}`)));

    return {
      head: [h('h3', null, text.title), h('p', { class: 'mp-hint' }, text.hint)],
      octave: [
      control(text.octave, text.octaveHelp, rangeControl({
        learn: 'octave', label: text.octave, min: -3, max: 3, read: () => state.octave, write: (v) => setMode('octave', v),
        format: (v) => (v > 0 ? `+${v}` : String(v)),
      }, syncs)),
      control(text.transpose, text.transposeHelp, rangeControl({
        learn: 'transpose', label: text.transpose, min: -12, max: 12, read: () => state.transpose, write: (v) => setMode('transpose', v),
        format: (v) => (v > 0 ? `+${v}` : String(v)),
      }, syncs)),
      note(text.octaveDevice[device]),
      ],
      curves: [
      h('h4', null, text.curves),
      h('p', null, text.curvesIntro),
      h('ul', { class: 'muted mp-list' }, text.curveHelp.map((line) => h('li', null, line))),
      curve(text.curveKeys, 'keys'),
      curve(text.curvePads, 'pads'),
      note(text.curveDevice[device]),
      ],
      banks: [
      h('h4', null, text.banks),
      h('p', null, text.banksIntro),
      h('p', { class: 'mp-hint' }, text.banksHint),
      ...bankRows,
      ],
      info: [
      h('h4', null, text.infoTitle),
      h('p', { class: 'muted' }, text.infoIntro),
      h('dl', { class: 'mp-info' }, text.info[device].flatMap(([term, line]) => [h('dt', null, term), h('dd', null, line)])),
      ],
      reset: [
      h('div', { class: 'widget__row' }, button(T.common.reset, { title: T.common.resetHelp, onClick: resetModes })),
      h('p', { class: 'muted mp-control__help' }, T.common.resetHelp),
      ],
    };
  }, props.only, props.compact);
}
