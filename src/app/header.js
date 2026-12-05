import { UI } from '../content/index.js';
import { LANGUAGE, setLanguage } from '../i18n/language.js';
import { connectMidi, getMidiState } from '../input/midi-input.js';
import { changeVolume, getDevice, getNotation, getVolume, isOnboarded, setDevice, toggleNotation } from '../state/settings.js';
import { getEnergy, getLevel } from '../state/progress.js';
import { DEVICE_IDS, DEVICES } from '../ui/instrument/geometry.js';
import { h } from '../utils/dom.js';
import { events } from '../utils/events.js';

const NAV_ITEMS = [
  { key: 'home', label: UI.nav.home, path: 'home' },
  { key: 'lessons', label: UI.nav.lessons, path: 'lessons' },
  { key: 'free', label: UI.nav.free, path: 'free' },
];

/** Highlighted item of the navigation for a route. */
export function navKeyFor(routeName) {
  if (routeName === 'home') return 'home';
  if (routeName === 'free') return 'free';
  return 'lessons';
}

/** A row of buttons where one is picked (keyboard, note names, language). */
function choice(label, options, isPicked, pick) {
  const buttons = options.map(({ value, text }) => h('button', {
    type: 'button', class: 'settings__option', onclick: () => pick(value),
  }, text));
  const refresh = () => buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(isPicked(options[i].value))));
  refresh();
  return { element: h('div', { class: 'settings__row' }, h('span', { class: 'settings__label' }, label), h('div', { class: 'settings__choices', role: 'group', 'aria-label': label }, buttons)), refresh };
}

/** The settings button and its small panel: keyboard, note names, language and volume. */
function createSettings() {
  const H = UI.header;
  const device = choice(H.keyboard, DEVICE_IDS.map((id) => ({ value: id, text: DEVICES[id].name })),
    (id) => getDevice() === DEVICES[id], setDevice);
  const notes = choice(H.notes, [{ value: 'en', text: 'C D E' }, { value: 'solfege', text: 'Do Re Mi' }],
    (mode) => getNotation() === mode, (mode) => { if (getNotation() !== mode) toggleNotation(); });
  const language = choice(H.language, [{ value: 'pt-BR', text: 'Português' }, { value: 'en', text: 'English' }],
    (lang) => LANGUAGE === lang, (lang) => { if (lang !== LANGUAGE) setLanguage(lang); });
  const volume = h('input', {
    type: 'range', min: 0, max: 1, step: 0.05, value: getVolume(), 'aria-label': H.volume,
    oninput: (event) => changeVolume(Number(event.target.value)),
  });

  const panel = h('div', { class: 'settings', id: 'settings-panel', popover: 'auto', 'aria-label': H.settings },
    device.element, notes.element, language.element,
    h('label', { class: 'settings__row' }, h('span', { class: 'settings__label' }, H.volume), volume));
  const toggle = h('button', {
    class: 'header__icon', type: 'button', title: H.settings, 'aria-label': H.settings,
    popovertarget: 'settings-panel',
  }, h('span', { 'aria-hidden': 'true' }, '⚙'));

  // The panel opens under the button, kept inside the window.
  panel.addEventListener('beforetoggle', (event) => {
    if (event.newState !== 'open') return;
    volume.value = getVolume();
    const box = toggle.getBoundingClientRect();
    panel.style.top = `${box.bottom + 10}px`;
    panel.style.right = `${Math.max(12, innerWidth - box.right)}px`;
  });
  events.on('device:change', device.refresh);
  events.on('settings:change', notes.refresh);
  return [toggle, panel];
}

export function createHeader() {
  const score = h('span', { class: 'header__score', title: UI.header.energy });
  const connectButton = h('button', { class: 'chip chip--midi', type: 'button', onclick: connectMidi });
  const links = NAV_ITEMS.map((item) => h('a', { href: `#/${item.path}`, 'data-nav': item.key }, item.label));

  function refreshScore() {
    score.textContent = `✦ ${getEnergy()} · ${UI.header.level(getLevel())}`;
  }

  function refreshMidiButton() {
    const { status, deviceNames } = getMidiState();
    const connected = status === 'ok' && deviceNames.length > 0;
    connectButton.classList.toggle('is-connected', connected);
    connectButton.textContent = connected ? UI.midi.on : {
      ok: UI.midi.noDevice,
      unsupported: UI.midi.unsupported,
      denied: UI.midi.denied,
      idle: UI.midi.connect,
    }[status];
    connectButton.title = connected ? deviceNames.join(', ') : UI.midi.hint;
  }

  // The first visit sees only the setup window: no lessons yet, so no menu and no score.
  const nav = h('nav', { class: 'header__nav', 'aria-label': UI.nav.label }, links);
  const refreshAccess = () => {
    const open = isOnboarded();
    nav.hidden = !open;
    score.hidden = !open;
  };
  events.on('onboarding:change', refreshAccess);
  refreshAccess();

  events.on('progress:change', refreshScore);
  events.on('midi:status', refreshMidiButton);
  events.on('route:change', ({ name }) => {
    const active = navKeyFor(name);
    links.forEach((link) => {
      const isActive = link.dataset.nav === active;
      link.classList.toggle('is-active', isActive);
      if (isActive) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  });
  refreshScore();
  refreshMidiButton();

  return h('header', { class: 'header' },
    h('a', { class: 'header__brand', href: '#/home' }, UI.brand),
    nav,
    h('div', { class: 'header__tools' }, score, connectButton, ...createSettings()));
}
