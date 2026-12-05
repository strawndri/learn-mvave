import { UI } from '../content/index.js';
import { noteOff, noteOn } from '../audio/synth.js';
import { changeVolume, getVolume, setSoundChecked } from '../state/settings.js';
import { h } from '../utils/dom.js';
import { createScope } from '../utils/scope.js';

/** A short sound check: play a few notes, set the volume, say if it was heard (onHeard runs then). */
export function createSoundCheck({ onHeard } = {}) {
  const T = UI.home.sound;
  const scope = createScope();
  const tips = h('ul', { class: 'sound-check__tips', hidden: true }, T.tips.map((tip) => h('li', null, tip)));

  const volume = h('input', {
    type: 'range', min: 0, max: 1, step: 0.05, value: getVolume(), 'aria-label': UI.header.volume,
    oninput: (event) => changeVolume(Number(event.target.value)),
  });

  /** C E G, one after the other. */
  function playNotes() {
    [60, 64, 67].forEach((midi, index) => {
      scope.timeout(() => noteOn(midi, 90), index * 350);
      scope.timeout(() => noteOff(midi), index * 350 + 600);
    });
  }

  const section = h('section', { class: 'sound-check' },
    h('h2', { id: 'wizard-title', tabindex: -1 }, T.title),
    h('p', { class: 'muted' }, T.intro),
    h('div', { class: 'sound-check__row' },
      h('button', { class: 'btn', type: 'button', onclick: playNotes }, T.play),
      h('label', { class: 'field' }, volume)),
    h('div', { class: 'sound-check__row' },
      h('button', { class: 'btn btn--primary btn--big', type: 'button', onclick: () => { setSoundChecked(true); onHeard?.(); } }, T.heard),
      h('button', { class: 'link', type: 'button', onclick: () => { setSoundChecked(false); tips.hidden = !tips.hidden; } }, T.notHeard)),
    tips);

  return { element: section, destroy: scope.dispose };
}
