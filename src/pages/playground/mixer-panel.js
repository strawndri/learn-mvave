import { UI } from '../../content/index.js';
import { FADERS, getFaderValue } from '../../input/faders.js';
import { state as modes } from '../../modes/performance.js';
import { getDevice } from '../../state/settings.js';
import { h } from '../../utils/dom.js';
import { events } from '../../utils/events.js';

const FADERS_PER_BANK = 4;
const FLASH_MS = 500;

/**
 * The playground's mixer: the eight faders of the site standing up, like a mixing desk.
 * Faders 1-4 are volumes and 5-8 the effects (see input/faders.js). Moving one here goes through
 * 'control:change', the same road as a real fader, so the drawing and its screen follow too.
 * The group the real faders move right now (FADER BANK) is lit, and a fader glows when it moves.
 */
export function createMixerPanel(scope) {
  const T = UI.freePlay.mixer;
  const strips = FADERS.map((fader, index) => {
    const key = fader.mix ?? fader.fx;
    const value = h('output', { class: 'strip__value' });
    // The real input sits invisible over a drawn fader: it keeps the keyboard and screen reader
    // support of a native slider, and the drawing looks the same in every browser.
    const input = h('input', {
      class: 'strip__fader',
      type: 'range', min: 0, max: 127, step: 1, orient: 'vertical',
      'aria-label': `${index + 1}. ${UI.instrument.faderNames[key]}`,
      title: UI.instrument.faderNames[key],
      oninput: (event) => events.emit('control:change', { group: 'faders', index, value: Number(event.target.value) / 127 }),
    });
    const element = h('div', { class: 'strip', 'data-learn': `fader-${index + 1}` },
      h('span', { class: 'strip__number' }, index + 1),
      value,
      h('div', { class: 'strip__slot' }, h('i', { class: 'strip__track' }), h('i', { class: 'strip__cap' }), input),
      h('span', { class: 'strip__label' }, T.short[key]));
    return { element, input, value, timer: null };
  });

  const groups = [T.volume, T.effects].map((title, bank) => h('div', { class: 'mixer__group' },
    h('h3', null, title),
    h('div', { class: 'mixer__strips' }, ...strips.slice(bank * FADERS_PER_BANK, (bank + 1) * FADERS_PER_BANK).map((strip) => strip.element))));
  const hint = h('p', { class: 'mixer__hint muted' });

  function sync() {
    strips.forEach(({ input, value, element }, index) => {
      const level = Math.round(getFaderValue(index) * 127);
      input.value = level;
      value.textContent = level;
      element.style.setProperty('--fill', level / 127);
    });
    const hasFaders = Boolean(getDevice().faders);
    groups.forEach((group, bank) => group.classList.toggle('is-live', hasFaders && modes.banks.faders === bank));
    hint.textContent = hasFaders ? T.bankHint(modes.banks.faders) : T.bankHintNoFaders;
  }

  // A real fader (or this panel) moved: let that strip glow for a moment.
  scope.on('control:change', ({ group, index }) => {
    if (group !== 'faders') return;
    const strip = strips[index % strips.length];
    strip.element.classList.add('is-moving');
    clearTimeout(strip.timer);
    strip.timer = setTimeout(() => strip.element.classList.remove('is-moving'), FLASH_MS);
  });
  scope.add(() => strips.forEach((strip) => clearTimeout(strip.timer)));
  scope.on('sound:change', sync);
  scope.on('performance:change', sync);
  scope.on('device:change', sync);
  sync();

  return h('section', { class: 'panel mixer-panel', 'aria-label': T.title },
    h('header', { class: 'panel__head' }, h('h2', null, T.title)),
    h('div', { class: 'mixer' }, ...groups),
    hint);
}
