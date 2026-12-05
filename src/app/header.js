import { UI } from '../content/index.js';
import { LANGUAGE, setLanguage } from '../i18n/language.js';
import { connectMidi, getMidiState } from '../input/midi-input.js';
import { changeVolume, getDevice, getNotation, getVolume, toggleNotation } from '../state/settings.js';
import { getEnergy, getLevel } from '../state/progress.js';
import { h } from '../utils/dom.js';
import { events } from '../utils/events.js';

/** Which lesson each shortcut in the navigation opens. */
const NAV_ITEMS = [
  { key: 'home', label: UI.nav.home, path: 'home' },
  { key: 'lessons', label: UI.nav.lessons, path: 'lessons' },
  { key: 'songs', label: UI.nav.songs, path: 'lesson/songs' },
  { key: 'free', label: UI.nav.free, path: 'free' },
  { key: 'manual', label: UI.nav.manual, path: 'lesson/device' },
  { key: 'references', label: UI.nav.references, path: 'references' },
];

/** Highlighted item of the navigation for a route. */
export function navKeyFor(routeName, params) {
  if (routeName === 'home') return 'home';
  if (routeName === 'free') return 'free';
  if (routeName === 'references') return 'references';
  if (routeName === 'lesson') {
    return { songs: 'songs', device: 'manual' }[params[0]] || 'lessons';
  }
  return 'lessons';
}

export function createHeader() {
  const energy = h('span', { class: 'header__energy', title: UI.header.energy });
  const level = h('span', { class: 'header__level' });
  const connectButton = h('button', { class: 'chip', type: 'button', onclick: connectMidi });
  const notationButton = h('button', { class: 'chip', type: 'button', title: UI.header.notationHint, onclick: toggleNotation });
  const languageButton = h('button', {
    class: 'chip', type: 'button', title: UI.header.languageHint,
    onclick: () => setLanguage(LANGUAGE === 'en' ? 'pt-BR' : 'en'),
  }, UI.header.language);
  const deviceButton = h('a', { class: 'chip chip--link', href: '#/home', title: UI.header.deviceHint });
  const volume = h('input', {
    type: 'range', min: 0, max: 1, step: 0.05, value: getVolume(), 'aria-label': UI.header.volume,
    oninput: (event) => changeVolume(Number(event.target.value)),
  });
  const links = NAV_ITEMS.map((item) => h('a', { href: `#/${item.path}`, 'data-nav': item.key }, item.label));

  function refreshScore() {
    energy.textContent = `✦ ${getEnergy()}`;
    level.textContent = UI.header.level(getLevel());
  }

  function refreshMidiButton() {
    const { status, deviceNames } = getMidiState();
    connectButton.classList.toggle('is-connected', status === 'ok' && deviceNames.length > 0);
    connectButton.textContent = {
      ok: deviceNames.length ? UI.midi.connected(deviceNames[0]) : UI.midi.noDevice,
      unsupported: UI.midi.unsupported,
      denied: UI.midi.denied,
      idle: UI.midi.connect,
    }[status];
    connectButton.title = status === 'ok' && deviceNames.length ? deviceNames.join(', ') : UI.midi.hint;
  }

  const refreshNotation = () => { notationButton.textContent = UI.header.notation(getNotation()); };
  const refreshDevice = () => { deviceButton.textContent = UI.header.device(getDevice().name); };

  events.on('progress:change', refreshScore);
  events.on('midi:status', refreshMidiButton);
  events.on('settings:change', refreshNotation);
  events.on('device:change', refreshDevice);
  events.on('route:change', ({ name, params }) => {
    const active = navKeyFor(name, params);
    links.forEach((link) => {
      const isActive = link.dataset.nav === active;
      link.classList.toggle('is-active', isActive);
      if (isActive) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  });
  refreshScore();
  refreshMidiButton();
  refreshNotation();
  refreshDevice();

  return h('header', { class: 'header' },
    h('a', { class: 'header__brand', href: '#/home' }, UI.brand),
    h('nav', { class: 'header__nav', 'aria-label': UI.nav.label }, links),
    h('div', { class: 'header__tools' },
      energy, level, connectButton, deviceButton, notationButton, languageButton,
      h('label', { class: 'header__volume' }, `${UI.header.volume} `, volume)));
}
