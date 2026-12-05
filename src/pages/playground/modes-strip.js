import { MAX_BPM, MIN_BPM, createMetronomeClock } from '../../audio/metronome-clock.js';
import { MODE_PANELS, UI } from '../../content/index.js';
import { ARP_MODES, CHORD_QUALITIES, RATES, SCALE_TYPES, setMode, state } from '../../modes/performance.js';
import { registerTarget } from '../../input/midi-learn.js';
import { getDevice } from '../../state/settings.js';
import { pitchClassName } from '../../theory/notes.js';
import { h } from '../../utils/dom.js';

const signed = (number) => (number > 0 ? `+${number}` : String(number));
const pitchOptions = () => Array.from({ length: 12 }, (_, pc) => [String(pc), pitchClassName(pc)]);

/**
 * A small select bound to the performance state; `syncs` puts the state back in it. It sits in a
 * wrapper with the MIDI learn id, since a select cannot show the learned control's badge itself.
 */
function select(label, options, read, write, syncs, learn) {
  const element = h('select', { class: 'tile__select', 'aria-label': label, onchange: (event) => write(event.target.value) },
    options.map(([value, text]) => h('option', { value }, text)));
  syncs.push(() => { element.value = String(read()); });
  return h('span', { class: 'tile__pick', 'data-learn': learn }, element);
}

/**
 * The strip under the keyboard: one tile per keyboard function, the same ones the real buttons
 * have. Octave and transpose step with − and +; ARP, SCALE, CHORD and NOTE REPEAT light up when
 * on and keep their main choice next to them.
 * "More" on a tile opens the full panel of that function in the tool dock (`openTool`).
 */
export function createModesStrip(scope, { openTool }) {
  const T = UI.freePlay.modes;
  const text = MODE_PANELS;
  const root = h('div', { class: 'modes-strip' });
  let syncs = [];

  const more = (tool) => h('button', { class: 'tile__more', type: 'button', title: UI.freePlay.tools[tool][0], 'aria-label': `${T.more}: ${UI.freePlay.tools[tool][0]}`, onclick: () => openTool(tool) }, '⋯');

  function stepper(label, group, min, max, tool) {
    const value = h('output', { class: 'tile__value' });
    const step = (by) => setMode(group, Math.max(min, Math.min(max, state[group] + by)));
    syncs.push(() => {
      value.textContent = signed(state[group]);
      value.classList.toggle('is-changed', state[group] !== 0);
    });
    return h('div', { class: 'tile tile--stepper', 'data-learn': group },
      h('div', { class: 'tile__head' }, h('span', { class: 'tile__label' }, label), more(tool)),
      h('div', { class: 'tile__body' },
        h('button', { class: 'tile__step', type: 'button', 'aria-label': `${label}: ${T.lower}`, onclick: () => step(-1) }, '−'),
        value,
        h('button', { class: 'tile__step', type: 'button', 'aria-label': `${label}: ${T.higher}`, onclick: () => step(1) }, '+')));
  }

  function toggleTile(label, isOn, turn, controls, tool, learn) {
    const led = h('button', { class: 'tile__toggle', type: 'button', 'data-learn': learn, onclick: () => turn(!isOn()) }, h('i', { class: 'led' }), label);
    const tile = h('div', { class: 'tile tile--toggle' },
      h('div', { class: 'tile__head' }, led, more(tool)),
      h('div', { class: 'tile__body' }, ...controls));
    syncs.push(() => {
      tile.classList.toggle('is-on', isOn());
      led.setAttribute('aria-pressed', String(isOn()));
    });
    return tile;
  }


  function draw() {
    syncs = [];
    const device = getDevice().id;
    const smk37 = device === 'smk37';
    const scaleTypes = smk37 ? Object.keys(SCALE_TYPES) : ['major', 'minor'];
    const tiles = [
      stepper(T.octave, 'octave', -3, 3, 'settings'),
      stepper(T.transpose, 'transpose', -12, 12, 'settings'),
      toggleTile(T.arp, () => state.arp.on, (on) => setMode('arp', { on }), [
        select(text.arp.rate, RATES.map((rate) => [rate, rate]), () => state.arp.rate, (rate) => setMode('arp', { rate }), syncs, 'arp-rate'),
        select(text.arp.mode, ARP_MODES.map((id) => [id, text.arp.modes[id][0]]), () => state.arp.mode, (mode) => setMode('arp', { mode }), syncs, 'arp-mode'),
      ], 'arp', 'arp'),
      toggleTile(T.scale, () => state.scale.on, (on) => setMode('scale', { on }), [
        select(text.scaleChord.base, pitchOptions(), () => state.scale.base, (base) => setMode('scale', { base: Number(base) }), syncs, 'scale-base'),
        select(T.scale, scaleTypes.map((id) => [id, text.scaleChord.scaleTypes[id]]), () => (scaleTypes.includes(state.scale.type) ? state.scale.type : 'major'), (type) => setMode('scale', { type }), syncs, 'scale-type'),
      ], 'scaleChord', 'scale'),
      smk37
        ? toggleTile(T.chord, () => state.chord.on, (on) => setMode('chord', { on, mode: 'fixed' }), [
          select(T.chord, Object.keys(CHORD_QUALITIES).map((id) => [id, text.scaleChord.quality[id]]), () => state.chord.quality, (quality) => setMode('chord', { quality, mode: 'fixed' }), syncs, 'chord-quality'),
        ], 'scaleChord', 'chord')
        // The SMK-25 smart chord follows a key: the choice here is that key.
        : toggleTile(T.chord, () => state.chord.on, (on) => setMode('chord', { on, mode: 'key' }), [
          select(text.scaleChord.base, pitchOptions(), () => state.chord.base, (base) => setMode('chord', { base: Number(base), mode: 'key' }), syncs, 'chord-base'),
        ], 'scaleChord', 'chord'),
      smk37 && toggleTile(T.repeat, () => state.repeat.on, (on) => setMode('repeat', { on }), [
        select(text.repeat.rate, RATES.map((rate) => [rate, rate]), () => state.repeat.rate, (rate) => setMode('repeat', { rate }), syncs, 'repeat-rate'),
      ], 'repeat', 'repeat'),
    ].filter(Boolean);
    root.replaceChildren(...tiles);
    syncs.forEach((fn) => fn());
  }

  scope.on('performance:change', () => syncs.forEach((fn) => fn()));
  scope.on('device:change', draw);
  draw();
  return root;
}

/**
 * The metronome of the playground, small enough for the top bar: on/off with a light, the tempo
 * with − and +, tap tempo, and a dot per beat. It shares its clock code with the metronome widget.
 */
export function createMetronomeControl(scope) {
  const T = UI.freePlay.modes;
  const value = h('output', { class: 'metro__value' });
  const dots = h('span', { class: 'beat-dots' });
  const start = h('button', { class: 'tile__toggle', type: 'button', 'data-learn': 'metronome', onclick: () => clock.toggle() }, h('i', { class: 'led' }), T.metronome);
  const element = h('div', { class: 'metro', role: 'group', 'aria-label': T.metronome },
    start,
    h('span', { class: 'metro__tempo', 'data-learn': 'metronome-bpm' },
      h('button', { class: 'tile__step', type: 'button', 'aria-label': `${T.metronome}: ${T.lower}`, onclick: () => clock.setBpm(clock.bpm - 5) }, '−'),
      value,
      h('button', { class: 'tile__step', type: 'button', 'aria-label': `${T.metronome}: ${T.higher}`, onclick: () => clock.setBpm(clock.bpm + 5) }, '+')),
    h('button', { class: 'tile__tap', type: 'button', 'data-learn': 'metronome-tap', onclick: () => clock.tap() }, T.tap),
    dots);
  const show = () => {
    value.replaceChildren(String(clock.bpm), h('small', null, ` ${T.bpm}`));
    element.classList.toggle('is-on', clock.running);
    start.setAttribute('aria-pressed', String(clock.running));
    if (dots.children.length !== clock.beatsPerBar) dots.replaceChildren(...Array.from({ length: clock.beatsPerBar }, () => h('i')));
  };
  const beat = (index) => [...dots.children].forEach((dot, i) => {
    dot.classList.toggle('is-on', i === index);
    dot.classList.toggle('is-first', i === index && index === 0);
  });
  const clock = createMetronomeClock(scope, { onBeat: beat, onChange: show });
  // MIDI learn: a pad can start the metronome or tap the tempo, a knob can set the tempo.
  scope.add(registerTarget('metronome', { kind: 'toggle', read: () => clock.running, write: (on) => (on ? clock.start() : clock.stop()) }));
  scope.add(registerTarget('metronome-bpm', { kind: 'range', min: MIN_BPM, max: MAX_BPM, read: () => clock.bpm, write: (bpm) => clock.setBpm(bpm) }));
  scope.add(registerTarget('metronome-tap', { kind: 'action', run: () => clock.tap() }));
  show();
  return element;
}
