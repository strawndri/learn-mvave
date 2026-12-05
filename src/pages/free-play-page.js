import { replaceRoute } from '../app/router.js';
import * as synth from '../audio/synth.js';
import { UI } from '../content/index.js';
import { getDevice } from '../state/settings.js';
import { createRecorder } from '../ui/recorder.js';
import { h } from '../utils/dom.js';
import { createScope } from '../utils/scope.js';
import { readStored, writeStored } from '../utils/storage.js';
import { WIDGETS } from '../widgets/index.js';
import { createLearnControls } from './playground/learn-mode.js';
import { createMixerPanel } from './playground/mixer-panel.js';
import { createMetronomeControl, createModesStrip } from './playground/modes-strip.js';
import { createSoundPanel } from './playground/sound-panel.js';
import { createStage } from './stage.js';

/**
 * The full tools, opened in the dock under the keyboard. `devices` limits a tool to some keyboards;
 * `props` go to the widget. Every tool opens "compact": only its controls, no explanations.
 * The metronome is not here: it sits in the top bar, always in reach. The sound tool shows only
 * PARA and FX: the bank and the patch are in the sound panel.
 */
const TOOLS = [
  { id: 'scales', widget: 'scaleExplorer' },
  { id: 'arp', widget: 'arpPanel' },
  { id: 'scaleChord', widget: 'scaleChordPanel' },
  { id: 'repeat', widget: 'repeatPanel', devices: ['smk37'] },
  { id: 'settings', widget: 'keyboardSettings' },
  { id: 'sounds', widget: 'soundLab', devices: ['smk37'], props: { only: ['para', 'fx'] } },
  { id: 'sequencer', widget: 'sequencer', devices: ['smk37'] },
  { id: 'monitor', widget: 'midiMonitor' },
];

// The keyboard may grow up to this zoom on a big screen (it is the centre of the page) and shrink
// to the smaller one on a short window, so it is never cut.
const STAGE_MAX_SCALE = 1.6;
const STAGE_MIN_SCALE = 0.3;

/**
 * The playground, laid out like a control panel around the keyboard:
 *   top bar      title, the sound that plays now, the metronome, the recorder;
 *   left         the sound: piano or synth, banks and patches (SMK-37 only, like the real PATCH);
 *   centre       the keyboard, big, with a strip of the keyboard functions under it;
 *   right        the mixer: faders 1-4 (volumes) and 5-8 (effects);
 *   bottom       a dock with the full tools, only their controls; it opens over the keyboard's space.
 * "MIDI learn" in the top bar binds any setting to a knob, fader or pad of the real keyboard.
 * Route: #/free shows the panel with the dock closed, #/free/<tool> opens that tool.
 */
export function renderFreePlayPage(container, [toolParam]) {
  const pageScope = createScope();
  let toolScope = createScope();
  const smk37 = getDevice().id === 'smk37';
  const tools = TOOLS.filter((tool) => !tool.devices || tool.devices.includes(getDevice().id));
  const { element: stageElement, instrument } = createStage(pageScope, { maxScale: STAGE_MAX_SCALE, minScale: STAGE_MIN_SCALE });

  // ----- the dock: a tab per tool; the open tool shows under the tabs, the close button ends the row
  let openId = null;
  const dockBody = h('div', { class: 'dock__body' });
  const dockPanel = h('div', { class: 'dock__panel', hidden: true }, dockBody);
  const closeButton = h('button', { class: 'dock__close', type: 'button', title: UI.freePlay.close, 'aria-label': UI.freePlay.close, hidden: true, onclick: () => showTool(null) }, '×');
  const tabs = new Map(tools.map((tool) => {
    const [name, hint] = UI.freePlay.tools[tool.id];
    const tab = h('button', { class: 'dock__tab', type: 'button', title: hint, onclick: () => showTool(openId === tool.id ? null : tool.id) }, name);
    return [tool.id, tab];
  }));

  const page = h('div', { class: `play${smk37 ? '' : ' play--no-sound'}` });

  function showTool(id) {
    const tool = tools.find((item) => item.id === id) ?? null;
    toolScope.dispose();
    toolScope = createScope();
    instrument.reset();
    dockBody.replaceChildren();
    openId = tool?.id ?? null;
    page.classList.toggle('has-dock', Boolean(tool));
    dockPanel.hidden = !tool;
    closeButton.hidden = !tool;
    if (tool) WIDGETS[tool.widget](dockBody, { instrument, scope: toolScope, props: { ...tool.props, compact: true } });
    tabs.forEach((tab, tabId) => {
      tab.classList.toggle('is-active', tabId === openId);
      tab.setAttribute('aria-expanded', String(tabId === openId));
    });
    writeStored('playground-tool', openId);
    replaceRoute(openId ? `free/${openId}` : 'free');
  }

  // ----- the top bar: what plays now, like the keyboard's own screen
  const nowPlaying = h('p', { class: 'now-playing' });
  function showNowPlaying() {
    const { enabled, bankId, patch, patchData } = synth.getSoundState();
    const T = UI.freePlay.sound;
    nowPlaying.replaceChildren(h('i', { class: 'now-playing__dot' }), enabled && smk37 ? T.now(bankId, patch + 1, patchData.name) : T.nowPiano);
    nowPlaying.classList.toggle('is-synth', enabled && smk37);
  }
  pageScope.on('sound:change', showNowPlaying);
  showNowPlaying();

  const learn = createLearnControls(page, pageScope);
  page.append(
    h('header', { class: 'play__top' },
      h('h1', null, UI.freePlay.title),
      nowPlaying,
      createMetronomeControl(pageScope),
      learn.button,
      createRecorder(pageScope)),
    learn.bar,
    h('div', { class: 'play__deck' },
      smk37 ? createSoundPanel(pageScope) : null,
      h('div', { class: 'play__center' },
        h('div', { class: 'play__stage' }, stageElement),
        createModesStrip(pageScope, { openTool: showTool })),
      createMixerPanel(pageScope)),
    h('section', { class: 'dock', 'aria-label': UI.freePlay.dockLabel },
      h('nav', { class: 'dock__tabs' }, ...tabs.values(), closeButton),
      dockPanel));
  container.append(page);

  showTool(toolParam || readStored('playground-tool', null));
  document.title = `${UI.freePlay.title} · ${UI.brand}`;

  return () => {
    toolScope.dispose();
    pageScope.dispose();
  };
}
