import { canRecord, extensionFor, formatDuration, startRecording, toWav } from '../audio/recorder.js';
import { UI } from '../content/index.js';
import { h } from '../utils/dom.js';

/**
 * The record button and the list of takes. Takes live in memory until the page is reloaded,
 * so they survive moving between pages of the site.
 */

const takes = []; // { number, url, ms, extension }
let takeCount = 0;

export function createRecorder(scope) {
  const T = UI.recorder;
  const button = h('button', { class: 'btn recorder__button', type: 'button' });
  const timer = h('span', { class: 'recorder__timer', 'aria-live': 'off' });
  const list = h('ol', { class: 'recorder__takes' });
  const note = h('p', { class: 'recorder__note muted' });
  let recording = null;
  let tick = null;

  function drawButton() {
    const isOn = Boolean(recording);
    button.classList.toggle('is-recording', isOn);
    button.replaceChildren(h('i', { class: 'recorder__dot' }), isOn ? T.stop : T.record);
    button.setAttribute('aria-pressed', String(isOn));
    timer.hidden = !isOn;
  }

  function drawTakes() {
    list.replaceChildren(...takes.map((take) => h('li', { class: 'recorder__take' },
      h('span', { class: 'recorder__take-name' }, T.takeName(take.number, formatDuration(take.ms))),
      h('audio', { controls: true, src: take.url, preload: 'metadata' }),
      h('a', { class: 'btn', href: take.url, download: `learn-mvave-take-${take.number}.${take.extension}` }, T.download),
      h('button', { class: 'btn', type: 'button', onclick: () => removeTake(take) }, T.remove))));
    note.textContent = takes.length ? T.kept : T.hint;
  }

  function removeTake(take) {
    URL.revokeObjectURL(take.url);
    takes.splice(takes.indexOf(take), 1);
    drawTakes();
  }

  async function stop() {
    const current = recording;
    recording = null;
    clearInterval(tick);
    drawButton();
    const recorded = await current.stop();
    if (!recorded.blob.size) return;
    // The take is saved as WAV; if the browser cannot decode it, the original file is kept.
    const { blob, mimeType } = await toWav(recorded);
    takeCount += 1;
    takes.unshift({ number: takeCount, url: URL.createObjectURL(blob), ms: recorded.ms, extension: extensionFor(mimeType) });
    drawTakes();
  }

  function start() {
    recording = startRecording();
    if (!recording) {
      note.textContent = T.unsupported;
      return;
    }
    timer.textContent = '0:00';
    tick = setInterval(() => { timer.textContent = formatDuration(performance.now() - recording.startedAt); }, 250);
    drawButton();
  }

  button.addEventListener('click', () => (recording ? stop() : start()));
  scope.add(() => { if (recording) stop(); }); // leaving the page keeps what was recorded

  drawButton();
  drawTakes();
  if (!canRecord()) {
    button.disabled = true;
    note.textContent = T.unsupported;
  }
  return h('div', { class: 'recorder' }, h('div', { class: 'recorder__controls' }, button, timer), note, list);
}
