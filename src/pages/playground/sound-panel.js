import * as synth from '../../audio/synth.js';
import { BANKS, UI } from '../../content/index.js';
import { registerTarget } from '../../input/midi-learn.js';
import { h } from '../../utils/dom.js';

// The "hear it" phrase: four quick notes going up, then a held chord (semitones from the base note).
const PHRASE = [
  ...[0, 4, 7, 12].map((step, i) => ({ notes: [step], at: i * 240, ms: 200 })),
  { notes: [0, 4, 7], at: 1050, ms: 1300 },
];
const PHRASE_VELOCITY = 96;

/** A row of two buttons where one is pressed, like a hardware switch. */
function switchPair(left, right) {
  return h('div', { class: 'switch', role: 'group' }, left, right);
}
const switchButton = (text, onClick) => h('button', { class: 'switch__side', type: 'button', onclick: onClick }, text);

/**
 * The playground's sound panel: piano or the internal synth, the banks as tabs and the eight
 * patches of the shown bank as a list, one sound per line. A line picks the sound at once, so it
 * can be played right away; "hear it" plays a short phrase. Banks from E on are extras of the site.
 * When the bank changes from somewhere else (a learned knob, the PARA tool), the list follows it.
 */
export function createSoundPanel(scope) {
  const T = UI.freePlay.sound;
  let shownBank = synth.getSoundState().bank;
  let timers = [];
  let sounding = new Set();

  function stopPhrase() {
    timers.forEach(clearTimeout);
    timers = [];
    for (const midi of sounding) synth.noteOff(midi);
    sounding = new Set();
  }
  scope.add(stopPhrase);

  function playPhrase() {
    stopPhrase();
    if (!synth.getAudioContext()) return;
    const { enabled, patchData } = synth.getSoundState();
    const base = 60 + 12 * (enabled ? patchData.octave || 0 : 0);
    for (const { notes, at, ms } of PHRASE) {
      const midis = notes.map((step) => base + step);
      timers.push(setTimeout(() => midis.forEach((midi) => { sounding.add(midi); synth.noteOn(midi, PHRASE_VELOCITY); }), at));
      timers.push(setTimeout(() => midis.forEach((midi) => { sounding.delete(midi); synth.noteOff(midi); }), at + ms));
    }
  }

  let liveBank = shownBank;
  const pianoButton = switchButton(T.piano, () => synth.setPatchEnabled(false));
  const synthButton = switchButton(T.synth, () => synth.setPatchEnabled(true));
  const bankTabs = BANKS.map((bank, index) => h('button', {
    class: `bank-tab keep-case${bank.extra ? ' is-extra' : ''}`,
    type: 'button',
    title: bank.name,
    onclick: () => { shownBank = index; drawBank(); sync(); },
  }, bank.id));
  const bankTitle = h('p', { class: 'sound-panel__bank' });
  const list = h('ol', { class: 'patch-list' });
  let rows = [];

  const polyButton = switchButton(T.poly, () => synth.setPara({ mono: false }));
  const monoButton = switchButton(T.mono, () => synth.setPara({ mono: true }));
  const listenButton = h('button', { class: 'btn sound-panel__listen', type: 'button', 'data-learn': 'listen', onclick: playPhrase }, h('i', { class: 'play-icon' }), T.listen);
  scope.add(registerTarget('listen', { kind: 'action', run: playPhrase }));

  /** The list is rebuilt only when another bank is shown; `sync` lights the sound that plays. */
  function drawBank() {
    const bank = BANKS[shownBank];
    bankTitle.replaceChildren(h('b', null, h('span', { class: 'keep-case' }, bank.id), ` · ${bank.name}`), bank.extra ? h('small', { class: 'tag', title: T.extraHelp }, T.extra) : '');
    rows = bank.patches.map((patch, index) => h('button', {
      class: 'patch-row',
      type: 'button',
      title: patch.name,
      onclick: () => {
        synth.setPatchEnabled(true);
        synth.selectPatch(shownBank, index);
      },
    },
    h('span', { class: 'patch-row__number' }, index + 1),
    h('span', { class: 'patch-row__name' }, patch.name),
    h('span', { class: 'patch-row__engine' }, T.engines[patch.engine === 'analog' ? 'analog' : 'fm'])));
    list.classList.toggle('is-extra', Boolean(bank.extra));
    list.replaceChildren(...rows.map((row) => h('li', null, row)));
  }

  function sync() {
    const state = synth.getSoundState();
    if (state.bank !== liveBank) {
      liveBank = state.bank;
      if (shownBank !== liveBank) { shownBank = liveBank; drawBank(); }
    }
    const press = (button, on) => {
      button.classList.toggle('is-on', on);
      button.setAttribute('aria-pressed', String(on));
    };
    press(pianoButton, !state.enabled);
    press(synthButton, state.enabled);
    press(polyButton, !state.para.mono);
    press(monoButton, state.para.mono);
    bankTabs.forEach((tab, index) => {
      tab.classList.toggle('is-shown', index === shownBank);
      tab.classList.toggle('is-live', state.enabled && index === state.bank);
    });
    rows.forEach((row, index) => {
      const live = state.enabled && state.bank === shownBank && state.patch === index;
      row.classList.toggle('is-live', live);
      row.setAttribute('aria-pressed', String(live));
    });
  }
  scope.on('sound:change', sync);

  drawBank();
  sync();
  return h('section', { class: 'panel sound-panel', 'aria-label': T.title },
    h('header', { class: 'panel__head' }, h('h2', null, T.title), h('span', { class: 'learn-wrap', 'data-learn': 'synth' }, switchPair(pianoButton, synthButton))),
    h('div', { class: 'bank-tabs', role: 'group', 'aria-label': T.banks, 'data-learn': 'sound-bank' }, ...bankTabs),
    bankTitle,
    // The learn tag sits on a frame around the list: a badge inside the scrolling list would be cut.
    h('div', { class: 'patch-list-wrap', 'data-learn': 'sound-patch' }, list),
    h('footer', { class: 'panel__foot' }, listenButton, h('span', { class: 'learn-wrap', title: T.voicesHelp, 'data-learn': 'mono' }, switchPair(polyButton, monoButton))));
}
