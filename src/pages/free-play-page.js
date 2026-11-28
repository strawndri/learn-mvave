import { UI } from '../content/en/ui.js';
import { getDevice } from '../state/settings.js';
import { button } from '../ui/components.js';
import { h } from '../utils/dom.js';
import { createScope } from '../utils/scope.js';
import { WIDGETS } from '../widgets/index.js';
import { createStage } from './stage.js';

/** The tools offered in the playground, in tab order: [tab label, widget name, keyboards (all when missing)]. */
const ALL_TABS = [
  [UI.freePlay.tabs.metronome, 'metronome'],
  [UI.freePlay.tabs.scales, 'scaleExplorer'],
  [UI.freePlay.tabs.monitor, 'midiMonitor'],
  [UI.freePlay.tabs.arp, 'arpPanel'],
  [UI.freePlay.tabs.scaleChord, 'scaleChordPanel'],
  [UI.freePlay.tabs.repeat, 'repeatPanel', ['smk37']],
  [UI.freePlay.tabs.sounds, 'soundLab', ['smk37']],
  [UI.freePlay.tabs.sequencer, 'sequencer', ['smk37']],
  [UI.freePlay.tabs.settings, 'keyboardSettings'],
];

/** The playground: the instrument on the right and the tools on the left (metronome, scales, MIDI test, the keyboard's functions). */
export function renderFreePlayPage(container) {
  const TABS = ALL_TABS.filter(([, , devices]) => !devices || devices.includes(getDevice().id));
  const pageScope = createScope();
  let toolScope = createScope();
  const { element: stageElement, instrument } = createStage(pageScope);

  const tabButtons = TABS.map(([label, widgetName]) => button(label, { onClick: () => showTool(widgetName) }));
  const tool = h('div', { class: 'free__tool' });

  function showTool(widgetName) {
    toolScope.dispose();
    toolScope = createScope();
    instrument.reset();
    tool.replaceChildren();
    WIDGETS[widgetName](tool, { instrument, scope: toolScope, props: {} });
    tabButtons.forEach((tab, index) => tab.classList.toggle('is-active', TABS[index][1] === widgetName));
  }

  container.append(h('div', { class: 'lesson' },
    h('section', { class: 'lesson__text' },
      h('h1', { class: 'lesson__title' }, UI.freePlay.title),
      h('p', { class: 'lesson__body' }, UI.freePlay.intro(getDevice().name)),
      h('div', { class: 'free__tabs' }, tabButtons),
      h('div', { class: 'lesson__scroll' }, tool)),
    stageElement));
  showTool(TABS[0][1]);
  document.title = `${UI.freePlay.title} · ${UI.brand}`;

  return () => {
    toolScope.dispose();
    pageScope.dispose();
  };
}
