import * as synth from '../audio/synth.js';
import { SEQUENCER_TEXT as T } from '../content/en/sequencer-text.js';
import { RATES, state, stepMs } from '../modes/performance.js';
import {
  PATTERN_SLOTS, TICKS_PER_QUARTER, TRACKS, addKeyNote, buildTimeline, clearPattern, eventsBetween,
  loopMs, loopTicks, normalizePattern, recordLiveNote, setDrumStep, setNoteLength, stepAt,
  toggleDrumStep, toggleKeyNote,
} from '../modes/sequencer-core.js';
import { midiNoteName } from '../theory/notes.js';
import { button, optionSelect } from '../ui/components.js';
import { events } from '../utils/events.js';
import { h } from '../utils/dom.js';
import { readStored, writeStored } from '../utils/storage.js';

const PAGE = 16;
const TICK_MS = 10;
const CHORD_WINDOW_MS = 180;
const FIRST_DRUM_NOTE = 36;
const DEFAULTS = { pattern: 0, mode: 'keys', steps: 16, gate: 50, swing: 50, tempo: 120, rate: '1/16' };

/**
 * A step sequencer like the SMK-37 Pro's: 8 patterns of up to 64 steps in Key, Drum and Live modes.
 * Edits save by themselves into the current pattern, as on the keyboard.
 */
export function mountSequencer(container, { instrument, scope, props = {} }) {
  const settings = { ...DEFAULTS, ...readStored('seq:settings', {}) };
  if (props.mode) settings.mode = props.mode; // a lesson step can open a given mode: 'keys' | 'drum' | 'live'
  const stored = readStored('seq:patterns', []);
  const patterns = Array.from({ length: PATTERN_SLOTS }, (_, i) => normalizePattern(stored[i]));

  let page = 0;
  let track = 0; // selected drum track
  let selected = 0; // selected key step
  let recording = false;
  let playing = false;
  let startTime = 0;
  let lastPos = 0;
  let timeline = [];
  let playhead = 0;
  let chordTimer = null;
  const sounding = new Map(); // midi -> number of voices
  const heldLive = new Map(); // midi -> { startTick, vel }

  const pattern = () => patterns[settings.pattern];
  const timing = () => ({ steps: settings.steps, tempo: settings.tempo, rate: settings.rate, swing: settings.swing, gate: settings.gate / 100 });
  const total = () => loopMs(settings.steps, settings.tempo, settings.rate);
  const posMs = () => (performance.now() - startTime) % total();

  const save = () => {
    writeStored('seq:patterns', patterns);
    writeStored('seq:settings', settings);
    timeline = buildTimeline(pattern(), settings.mode, timing());
  };

  // ---------------------------------------------------------------- UI pieces
  const message = h('div', { class: 'sequencer__message', role: 'status', 'aria-live': 'polite' });
  const hint = h('div', { class: 'sequencer__hint' });
  const grid = h('div', { class: 'sequencer__grid' });
  const tracksBox = h('div', { class: 'sequencer__tracks' });
  const pagesBox = h('div', { class: 'widget__row sequencer__pages' });
  const notesBox = h('div', { class: 'sequencer__notes' });
  const liveBox = h('div', { class: 'sequencer__live' });
  const liveBar = h('i');
  const playButton = button(T.play, { primary: true, onClick: () => togglePlay() });
  const recButton = button(T.rec, { onClick: () => toggleRec() });
  const say = (text) => { message.textContent = text; };

  function range(label, key, min, max, format) {
    const out = h('output', null, format(settings[key]));
    const input = h('input', {
      type: 'range', min, max, value: settings[key], 'aria-label': label,
      oninput: (event) => { settings[key] = Number(event.target.value); out.textContent = format(settings[key]); save(); },
    });
    return h('label', { class: 'field' }, `${label} `, input, ' ', out);
  }

  function select(label, key, options, numeric = false) {
    return h('label', { class: 'field' }, `${label} `, optionSelect({
      label,
      value: String(settings[key]),
      options,
      onChange: (value) => { settings[key] = numeric ? Number(value) : value; onSettingsChange(key); },
    }));
  }

  function onSettingsChange(key) {
    if (key === 'steps') { page = Math.min(page, settings.steps / PAGE - 1); selected = Math.min(selected, settings.steps - 1); }
    if (key === 'pattern' || key === 'mode' || key === 'steps') { releaseAll(); if (playing && key === 'mode') liveFinish(); }
    save();
    renderAll();
  }

  const modeButtons = h('div', { class: 'widget__row' });

  // ---------------------------------------------------------------- rendering
  function renderGrid() {
    tracksBox.replaceChildren();
    notesBox.replaceChildren();
    grid.replaceChildren();
    liveBox.hidden = settings.mode !== 'live';
    grid.hidden = settings.mode === 'live';
    tracksBox.hidden = settings.mode !== 'drum';
    notesBox.hidden = settings.mode !== 'keys';
    pagesBox.replaceChildren();
    hint.textContent = T.hints[settings.mode];
    if (settings.mode === 'live') { renderLive(); return; }

    if (settings.mode === 'drum') {
      for (let t = 0; t < TRACKS; t++) {
        tracksBox.append(h('button', {
          type: 'button', class: `sequencer__track${t === track ? ' is-selected' : ''}${pattern().drum[t].some(Boolean) ? ' has-steps' : ''}`,
          title: T.track(t + 1), onclick: () => { track = t; synth.playDrum(FIRST_DRUM_NOTE + t, 100); renderGrid(); },
        }, h('b', null, t + 1), h('small', null, T.drumNames[t])));
      }
    }
    for (let i = 0; i < PAGE; i++) {
      const step = page * PAGE + i;
      grid.append(h('button', {
        type: 'button', class: 'sequencer__step', 'data-step': step, 'aria-label': T.stepLabel(step + 1),
        onclick: () => onStepClick(step),
      }));
    }
    if (settings.steps > PAGE) {
      for (let p = 0; p < settings.steps / PAGE; p++) {
        pagesBox.append(button(T.page(p + 1), { active: p === page, onClick: () => { page = p; renderGrid(); } }));
      }
    }
    refreshCells();
    renderNotes();
  }

  function heldBy(step) {
    for (let s = Math.max(0, step - 63); s < step; s++) {
      if (pattern().keys[s].some((n) => s + n.len > step)) return true;
    }
    return false;
  }

  function refreshCells() {
    for (const cell of grid.children) {
      const step = Number(cell.dataset.step);
      let on = false;
      let label = '';
      if (settings.mode === 'drum') on = pattern().drum[track][step];
      else {
        const notes = pattern().keys[step];
        on = notes.length > 0;
        label = notes.map((n) => midiNoteName(n.midi)).join(' ');
      }
      cell.classList.toggle('is-on', on);
      cell.classList.toggle('is-held', settings.mode === 'keys' && !on && heldBy(step));
      cell.classList.toggle('is-selected', settings.mode === 'keys' && step === selected);
      cell.classList.toggle('is-beat', step % 4 === 0);
      cell.classList.toggle('is-playhead', playing && step === playhead);
      cell.textContent = label;
      cell.setAttribute('aria-pressed', String(on));
    }
  }

  function renderNotes() {
    notesBox.replaceChildren();
    if (settings.mode !== 'keys') return;
    const notes = pattern().keys[selected];
    notesBox.append(h('div', { class: 'sequencer__notes-title' }, `${T.stepLabel(selected + 1)}: ${T.selectedNotes}`));
    if (!notes.length) { notesBox.append(h('small', null, T.noNotes)); return; }
    for (const note of notes) {
      notesBox.append(h('label', { class: 'field sequencer__note' }, `${midiNoteName(note.midi)} `, h('input', {
        type: 'number', min: 1, max: settings.steps - selected, value: note.len, 'aria-label': `${T.noteLength} ${midiNoteName(note.midi)}`,
        onchange: (event) => { setNoteLength(pattern(), selected, note.midi, Number(event.target.value), settings.steps); save(); renderGrid(); },
      })));
    }
    notesBox.append(h('small', null, T.removeNote));
  }

  function renderLive() {
    const count = pattern().live.length;
    liveBox.replaceChildren(h('div', { class: 'sequencer__live-bar' }, liveBar), h('small', null, `${count} notes`));
  }

  function renderAll() {
    modeButtons.replaceChildren(...['keys', 'drum', 'live'].map((mode) =>
      button(T.modes[mode], { active: settings.mode === mode, onClick: () => { settings.mode = mode; onSettingsChange('mode'); } })));
    renderGrid();
  }

  function renderTransport() {
    playButton.textContent = playing ? T.stop : T.play;
    playButton.classList.toggle('is-active', playing);
    recButton.classList.toggle('is-active', recording);
  }

  // ---------------------------------------------------------------- editing
  function onStepClick(step) {
    if (settings.mode === 'drum') {
      toggleDrumStep(pattern(), track, step);
      save();
      refreshCells();
    } else {
      selected = step;
      refreshCells();
      renderNotes();
    }
  }

  function onNoteOn({ midi, velocity }) {
    if (settings.mode === 'live') {
      if (recording && playing && !heldLive.has(midi)) heldLive.set(midi, { startTick: nowTicks(), vel: velocity || 96 });
      return;
    }
    if (settings.mode !== 'keys') return;
    if (recording && playing) {
      addKeyNote(pattern(), Math.round(posMs() / stepMs(settings.tempo, settings.rate)) % settings.steps, midi);
    } else if (recording) {
      // Automatic step recording: keys pressed together go in one step, then the cursor moves on.
      addKeyNote(pattern(), selected, midi);
      clearTimeout(chordTimer);
      chordTimer = setTimeout(() => {
        chordTimer = null;
        selected = (selected + 1) % settings.steps;
        page = Math.floor(selected / PAGE);
        renderGrid();
      }, CHORD_WINDOW_MS);
    } else {
      toggleKeyNote(pattern(), selected, midi);
      if (playing) releaseAll(); // a removed note would lose its note off and keep sounding
    }
    save();
    refreshCells();
    if (!chordTimer || !recording) renderNotes();
  }

  function onNoteOff({ midi }) {
    const held = heldLive.get(midi);
    if (!held) return;
    heldLive.delete(midi);
    commitLive(midi, held, nowTicks());
  }

  const nowTicks = () => (posMs() / 60000) * settings.tempo * TICKS_PER_QUARTER;

  function commitLive(midi, held, endTick) {
    const length = loopTicks(settings.steps, settings.rate);
    const end = endTick < held.startTick ? endTick + length : endTick;
    recordLiveNote(pattern(), { midi, startTick: held.startTick, endTick: end, vel: held.vel }, { total: length });
    save();
    if (settings.mode === 'live') renderLive();
  }

  function liveFinish() {
    for (const [midi, held] of heldLive) commitLive(midi, held, nowTicks());
    heldLive.clear();
  }

  function onPadHit({ index }) {
    const pad = index % TRACKS;
    if (settings.mode === 'drum') {
      track = pad;
      if (recording && playing) {
        setDrumStep(pattern(), pad, Math.round(posMs() / stepMs(settings.tempo, settings.rate)) % settings.steps, true);
        save();
      }
      renderGrid();
    } else if (settings.mode === 'keys') {
      selected = Math.min(page * PAGE + pad, settings.steps - 1);
      refreshCells();
      renderNotes();
    }
  }

  // ---------------------------------------------------------------- playback
  function lightKeys() {
    instrument?.markKeys([...sounding.keys()], 'target');
  }

  function releaseAll() {
    for (const midi of sounding.keys()) synth.noteOff(midi);
    sounding.clear();
    lightKeys();
  }

  function fire(event) {
    if (event.type === 'drum') {
      synth.playDrum(FIRST_DRUM_NOTE + event.track, event.vel);
      events.emit('pad:lit', { index: event.track });
    } else if (event.type === 'on') {
      if (sounding.has(event.midi)) synth.noteOff(event.midi);
      synth.noteOn(event.midi, event.vel);
      sounding.set(event.midi, 1);
      lightKeys();
    } else if (sounding.delete(event.midi)) {
      synth.noteOff(event.midi);
      lightKeys();
    }
  }

  function tick() {
    if (!playing) return;
    const pos = posMs();
    const due = eventsBetween(timeline, lastPos, pos, total());
    lastPos = pos;
    due.forEach(fire);
    const step = stepAt(pos, settings.steps, settings.tempo, settings.rate, settings.swing);
    if (step !== playhead) { playhead = step; refreshCells(); }
    liveBar.style.width = `${(pos / total()) * 100}%`;
  }

  function blocked() {
    if (state.arp.on) { say(T.messages.arpOn); return true; }
    if (state.repeat.on) { say(T.messages.repeatOn); return true; }
    return false;
  }

  function start() {
    if (playing || blocked()) return;
    if (!synth.getAudioContext()) return;
    timeline = buildTimeline(pattern(), settings.mode, timing());
    playing = true;
    startTime = performance.now();
    lastPos = -0.001;
    playhead = 0;
    say(recording ? T.messages.recording : T.messages.playing);
    renderTransport();
    tick();
  }

  function stop() {
    if (!playing) return;
    liveFinish();
    playing = false;
    releaseAll();
    liveBar.style.width = '0%';
    say(T.messages.stopped);
    renderTransport();
    refreshCells();
  }

  function togglePlay() { playing ? stop() : start(); }

  function toggleRec() {
    recording = !recording;
    if (recording && settings.mode === 'live' && !playing) start();
    else say(recording ? T.messages.recording : playing ? T.messages.playing : '');
    if (!recording) liveFinish();
    renderTransport();
  }

  // ---------------------------------------------------------------- controls
  const controls = h('div', { class: 'sequencer__controls' },
    h('div', { class: 'widget__row' }, playButton, recButton,
      button(T.clear, { onClick: () => { clearPattern(pattern()); releaseAll(); save(); say(T.messages.cleared); renderAll(); } })),
    modeButtons,
    h('div', { class: 'widget__row' },
      select(T.pattern, 'pattern', Array.from({ length: PATTERN_SLOTS }, (_, i) => [String(i), T.patternOption(i + 1)]), true),
      select(T.steps, 'steps', [16, 32, 48, 64].map((n) => [String(n), T.stepsOption(n)]), true),
      select(T.rate, 'rate', RATES.map((r) => [r, r]))),
    h('div', { class: 'widget__row' },
      range(T.tempo, 'tempo', 30, 240, (v) => `${v} bpm`),
      range(T.gate, 'gate', 10, 100, (v) => `${v}%`),
      range(T.swing, 'swing', 50, 75, (v) => `${v}%`)));

  container.append(h('div', { class: 'widget sequencer' }, controls, hint, tracksBox, pagesBox, grid, liveBox, notesBox, message));

  scope.on('note:on', onNoteOn);
  scope.on('note:off', onNoteOff);
  scope.on('pad:hit', onPadHit);
  scope.on('performance:change', () => { if (playing && (state.arp.on || state.repeat.on)) stop(); });
  scope.on('device:button', ({ id }) => {
    if (id === 'SEQ') container.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
    else if (id === 'PLAY') togglePlay();
    else if (id === 'REC') toggleRec();
  });
  scope.interval(tick, TICK_MS);
  scope.add(() => { clearTimeout(chordTimer); playing = false; releaseAll(); });

  save();
  renderAll();
  renderTransport();
}
