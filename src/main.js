import { UI } from './content/index.js';
import { createBackground } from './app/background.js';
import { createHeader } from './app/header.js';
import { createNotices } from './app/notices.js';
import { startRouter } from './app/router.js';
import { getAudioContext } from './audio/synth.js';
import { installComputerKeyboard } from './input/computer-keyboard.js';
import { reconnectMidiIfGranted } from './input/midi-input.js';
import { stopModes } from './modes/performance.js';
import { renderDonePage } from './pages/done-page.js';
import { renderFreePlayPage } from './pages/free-play-page.js';
import { renderHomePage } from './pages/home-page.js';
import { renderLessonMapPage } from './pages/lesson-map-page.js';
import { renderLessonPage } from './pages/lesson-page.js';
import { LANGUAGE } from './i18n/language.js';
import { lowercasePage } from './ui/lowercase.js';
import { initSettings, isOnboarded } from './state/settings.js';
import { h } from './utils/dom.js';
import { events } from './utils/events.js';

/** Start the app: apply saved settings, build the shell and show the page of the current address. */

document.querySelector('meta[name="description"]')?.setAttribute('content', UI.meta.description);
initSettings();
installComputerKeyboard();

// Browsers only start audio after a click or a key press (a MIDI note does not count). So every
// click and key press starts it, or wakes it up if the browser blocked it before.
window.addEventListener('pointerdown', () => getAudioContext());
window.addEventListener('keydown', () => getAudioContext());

const main = h('main', { class: 'page', tabindex: '-1' });
document.getElementById('app').append(
  createBackground(),
  h('div', { class: 'shell' }, createHeader(), createNotices(), main),
);

// Pages sized to the window (the lesson, the playground) need the real height of everything above them.
const shellTop = document.querySelector('.shell');
const syncHeaderHeight = () => document.documentElement.style.setProperty('--header-height', `${main.offsetTop}px`);
if (typeof ResizeObserver !== 'undefined') {
  const observer = new ResizeObserver(syncHeaderHeight);
  for (const part of shellTop.children) if (part !== main) observer.observe(part);
}
syncHeaderHeight();

startRouter({
  container: main,
  fallback: 'home',
  isLocked: () => !isOnboarded(),
  routes: {
    home: renderHomePage,
    lessons: renderLessonMapPage,
    lesson: renderLessonPage,
    done: renderDonePage,
    free: renderFreePlayPage,
  },
});

// Portuguese is shown in lowercase (see ui/lowercase.js).
if (LANGUAGE === 'pt-BR') lowercasePage();

// A running arpeggiator or repeating pad stops when the page changes.
events.on('route:change', stopModes);

reconnectMidiIfGranted();
