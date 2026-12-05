import { algorithmTopology } from '../audio/fm.js';
import * as synth from '../audio/synth.js';
import { BANKS } from '../content/index.js';
import { SOUND_LAB_TEXT as T } from '../content/index.js';
import { button } from '../ui/components.js';
import { h } from '../utils/dom.js';

// The demo phrase: four quick notes going up, then a held chord. Semitones from the base note.
const PHRASE = [
  ...[0, 4, 7, 12].map((step, i) => ({ notes: [step], at: i * 240, ms: 200 })),
  { notes: [0, 4, 7], at: 1050, ms: 1300 },
];
const PHRASE_VELOCITIES = [90, 70, 100, 80, 95];

/** A range input with its label, the value shown next to it and a one-line explanation. */
function slider({ label, help, min, max, step = 1, format, onInput, learn }) {
  const value = h('b', { class: 'sound-lab__value' });
  const input = h('input', {
    type: 'range', min, max, step, 'aria-label': label,
    oninput: (event) => onInput(Number(event.target.value)),
  });
  const element = h('div', { class: 'sound-lab__control', 'data-learn': learn },
    h('label', { class: 'field' }, `${label} `, input, value),
    h('small', { class: 'muted' }, help));
  return {
    element,
    set(number) {
      input.value = number;
      value.textContent = format(number);
    },
    enable(on) {
      input.disabled = !on;
      element.classList.toggle('is-disabled', !on);
    },
  };
}

const percent = (number) => `${Math.round(number)}%`;

/**
 * The SMK-37 Pro internal sound: turn it on, pick a bank and a patch (each click plays a short
 * phrase), and change the PARA page (algorithm, feedback, mono/poly, volume) and the FX page
 * (cutoff, distortion, reverb, delay).
 */
export function mountSoundLab(container, { scope, props = {} }) {
  let timers = [];
  let sounding = new Set();
  let shownBank = synth.getSoundState().bank;

  function stopPhrase() {
    timers.forEach(clearTimeout);
    timers = [];
    for (const midi of sounding) synth.noteOff(midi);
    sounding = new Set();
  }
  scope.add(stopPhrase);

  function playPhrase() {
    stopPhrase();
    if (!synth.getAudioContext()) {
      notice.hidden = false;
      return;
    }
    const { patchData } = synth.getSoundState();
    const base = 60 + 12 * (patchData.octave || 0);
    PHRASE.forEach(({ notes, at, ms }, i) => {
      const midis = notes.map((step) => base + step);
      timers.push(setTimeout(() => midis.forEach((midi) => {
        sounding.add(midi);
        synth.noteOn(midi, PHRASE_VELOCITIES[i]);
      }), at));
      timers.push(setTimeout(() => midis.forEach((midi) => {
        sounding.delete(midi);
        synth.noteOff(midi);
      }), at + ms));
    });
  }

  function pickPatch(index) {
    synth.setPatchEnabled(true);
    synth.selectPatch(shownBank, index);
    playPhrase();
  }

  const notice = h('p', { class: 'muted', hidden: true }, T.noAudio);
  const powerButton = button(T.off, { onClick: () => synth.setPatchEnabled(!synth.getSoundState().enabled) });
  // Banks E to H are extras of the site: they carry a small tag. The bank letter keeps its capital.
  const bankButtons = BANKS.map((bank, index) => {
    const bankButton = button(h('span', { class: 'keep-case' }, bank.id), {
      onClick: () => {
        shownBank = index;
        refresh();
      },
    });
    bankButton.append(T.bankName('', bank.name));
    if (bank.extra) bankButton.append(' ', h('small', { class: 'sound-lab__tag' }, T.extraTag));
    return bankButton;
  });
  const extraHelp = h('p', { class: 'muted' }, T.extraHelp);
  const patchList = h('div', { class: 'sound-lab__patches' });

  const algorithm = slider({ learn: 'para-algorithm', label: T.algorithm, help: T.algorithmHelp, min: 1, max: 32, format: String, onInput: (n) => synth.setPara({ algorithm: n }) });
  const algorithmShape = h('small', { class: 'muted sound-lab__shape' });
  const analogNote = h('p', { class: 'muted sound-lab__analog', hidden: true }, T.analogHelp);
  const feedback = slider({ learn: 'para-feedback', label: T.feedback, help: T.feedbackHelp, min: 0, max: 100, format: percent, onInput: (n) => synth.setPara({ feedback: n / 100 }) });
  const volume = slider({ learn: 'para-volume', label: T.volume, help: T.volumeHelp, min: 0, max: 100, format: percent, onInput: (n) => synth.setPara({ volume: n / 100 }) });
  const polyButton = button(T.poly, { onClick: () => synth.setPara({ mono: false }) });
  const monoButton = button(T.mono, { onClick: () => synth.setPara({ mono: true }) });

  // The FX sliders are faders 5 to 8 of the mixer (see input/faders.js), so they learn as those.
  const fxSliders = Object.fromEntries(['cutoff', 'distortion', 'reverb', 'delay'].map((key, index) => [key, slider({
    learn: `fader-${index + 5}`, label: T[key], help: T[`${key}Help`], min: 0, max: 100, format: percent,
    onInput: (n) => synth.setFx({ [key]: n / 100 }),
  })]));

  function refresh() {
    const state = synth.getSoundState();
    powerButton.textContent = state.enabled ? T.on : T.off;
    powerButton.classList.toggle('btn--primary', state.enabled);
    powerButton.setAttribute('aria-pressed', String(state.enabled));
    bankButtons.forEach((bankButton, index) => bankButton.classList.toggle('is-active', index === shownBank));
    patchList.replaceChildren(...BANKS[shownBank].patches.map((patch, index) => button(`${index + 1}. ${patch.name}`, {
      active: state.enabled && state.bank === shownBank && state.patch === index,
      onClick: () => pickPatch(index),
    })));
    algorithm.set(state.para.algorithm);
    algorithmShape.textContent = T.algorithmShape(algorithmTopology(state.para.algorithm).diagram);
    feedback.set(Math.round(state.para.feedback * 100));
    // An analog patch has no FM operators: algorithm and feedback would do nothing.
    const analog = state.enabled && state.patchData?.engine === 'analog';
    algorithm.enable(!analog);
    feedback.enable(!analog);
    algorithmShape.hidden = analog;
    analogNote.hidden = !analog;
    extraHelp.hidden = !BANKS[shownBank].extra;
    volume.set(Math.round(state.para.volume * 100));
    polyButton.classList.toggle('is-active', !state.para.mono);
    monoButton.classList.toggle('is-active', state.para.mono);
    for (const [key, control] of Object.entries(fxSliders)) control.set(Math.round(state.fx[key] * 100));
  }
  scope.on('sound:change', refresh);

  // Named parts of the lab, in order. A lesson step passes `only` to show just the parts it talks about.
  const parts = {
    power: [h('div', { class: 'widget__row' }, powerButton), h('p', { class: 'muted' }, T.onHelp), notice],
    patches: [
      h('div', { class: 'widget__row', role: 'group', 'aria-label': T.banks }, ...bankButtons),
      h('p', { class: 'muted' }, T.bankHelp),
      extraHelp,
      patchList,
      h('p', { class: 'muted' }, T.patchHelp),
    ],
    play: [h('div', { class: 'widget__row' },
      button(T.playAgain, { primary: true, onClick: playPhrase }),
      button(T.stop, { onClick: stopPhrase }))],
    para: [h('section', null,
      h('h4', null, T.para),
      analogNote,
      algorithm.element,
      algorithmShape,
      feedback.element,
      h('div', { class: 'sound-lab__control', 'data-learn': 'mono' },
        h('div', { class: 'widget__row', role: 'group', 'aria-label': T.voices }, `${T.voices} `, polyButton, monoButton),
        h('small', { class: 'muted' }, T.voicesHelp)),
      volume.element)],
    fx: [h('section', null,
      h('h4', null, T.fx),
      ...Object.values(fxSliders).map((control) => control.element))],
  };
  const only = props.only?.length ? props.only : null;
  const pick = (names) => names.flatMap((name) => parts[name] ?? []);
  container.append(h('div', { class: 'widget sound-lab' },
    ...(only
      ? pick(only)
      : [...pick(['power', 'patches', 'play']), h('div', { class: 'widget__columns sound-lab__pages' }, ...pick(['para', 'fx']))])));
  refresh();
}
