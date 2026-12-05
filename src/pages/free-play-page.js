import { replaceRoute } from '../app/router.js';
import { UI } from '../content/index.js';
import { getDevice } from '../state/settings.js';
import { createRecorder } from '../ui/recorder.js';
import { h } from '../utils/dom.js';
import { createScope } from '../utils/scope.js';
import { readStored, writeStored } from '../utils/storage.js';
import { WIDGETS } from '../widgets/index.js';
import { createStage } from './stage.js';

/** The playground tools, grouped as in the menu. `devices` limits a tool to some keyboards. */
const TOOLS = [
  { id: 'metronome', group: 'practice', widget: 'metronome' },
  { id: 'scales', group: 'practice', widget: 'scaleExplorer' },
  { id: 'arp', group: 'keyboard', widget: 'arpPanel' },
  { id: 'scaleChord', group: 'keyboard', widget: 'scaleChordPanel' },
  { id: 'repeat', group: 'keyboard', widget: 'repeatPanel', devices: ['smk37'] },
  { id: 'settings', group: 'keyboard', widget: 'keyboardSettings' },
  { id: 'sounds', group: 'music', widget: 'soundLab', devices: ['smk37'] },
  { id: 'sequencer', group: 'music', widget: 'sequencer', devices: ['smk37'] },
  { id: 'monitor', group: 'check', widget: 'midiMonitor' },
];

/**
 * The playground: the keyboard across the top with the recorder, then a menu of tools on the
 * left and the open tool on the right. Route: #/free/<tool id>; the last tool is remembered.
 */
export function renderFreePlayPage(container, [toolParam]) {
  const pageScope = createScope();
  let toolScope = createScope();
  const tools = TOOLS.filter((tool) => !tool.devices || tool.devices.includes(getDevice().id));
  const { element: stageElement, instrument } = createStage(pageScope);

  const toolTitle = h('h2', { class: 'play__tool-title' });
  const toolHint = h('p', { class: 'play__tool-hint muted' });
  const toolHost = h('div', { class: 'play__tool-body' });
  const menuButtons = new Map();

  const menu = h('nav', { class: 'play__menu', 'aria-label': UI.freePlay.menuLabel },
    Object.entries(UI.freePlay.groups).map(([group, groupName]) => {
      const inGroup = tools.filter((tool) => tool.group === group);
      if (!inGroup.length) return null;
      return h('div', { class: 'play__group' },
        h('h3', null, groupName),
        inGroup.map((tool) => {
          const [name, hint] = UI.freePlay.tools[tool.id];
          const item = h('button', { class: 'play__item', type: 'button', title: hint, onclick: () => showTool(tool.id) },
            h('b', null, name), h('small', null, hint));
          menuButtons.set(tool.id, item);
          return item;
        }));
    }));

  function showTool(id) {
    const tool = tools.find((item) => item.id === id) ?? tools[0];
    toolScope.dispose();
    toolScope = createScope();
    instrument.reset();
    const [name, hint] = UI.freePlay.tools[tool.id];
    toolTitle.textContent = name;
    toolHint.textContent = hint;
    toolHost.replaceChildren();
    WIDGETS[tool.widget](toolHost, { instrument, scope: toolScope, props: {} });
    menuButtons.forEach((item, itemId) => {
      item.classList.toggle('is-active', itemId === tool.id);
      if (itemId === tool.id) item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    });
    writeStored('playground-tool', tool.id);
    replaceRoute(`free/${tool.id}`);
  }

  container.append(h('div', { class: 'play' },
    h('header', { class: 'play__head' },
      h('div', null,
        h('h1', null, UI.freePlay.title),
        h('p', { class: 'muted' }, UI.freePlay.intro(getDevice().name))),
      createRecorder(pageScope)),
    h('div', { class: 'play__stage' }, stageElement),
    h('div', { class: 'play__body' },
      menu,
      h('section', { class: 'play__tool' }, toolTitle, toolHint, toolHost))));

  showTool(toolParam || readStored('playground-tool', 'metronome'));
  document.title = `${UI.freePlay.title} · ${UI.brand}`;

  return () => {
    toolScope.dispose();
    pageScope.dispose();
  };
}
